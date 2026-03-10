"""
Views for the Medicaments app.

Provides a ModelViewSet for CRUD operations on Medicament
with soft delete behavior on destroy, filtering, and CSV export.
"""

import csv

from django.db.models import F
from django.http import HttpResponse
from django.utils import timezone
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.medicaments.filters import MedicamentFilter
from apps.medicaments.models import Medicament
from apps.medicaments.serializers import MedicamentSerializer


class MedicamentViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des médicaments.

    Fournit les opérations CRUD avec soft delete :
    - GET    /medicaments/           → Liste paginée des médicaments actifs (filtrable)
    - POST   /medicaments/           → Créer un nouveau médicament
    - GET    /medicaments/{id}/      → Détail d'un médicament
    - PUT    /medicaments/{id}/      → Mise à jour complète
    - PATCH  /medicaments/{id}/      → Mise à jour partielle
    - DELETE /medicaments/{id}/      → Soft delete (est_actif=False)
    - GET    /medicaments/alertes/   → Médicaments en alerte de stock
    - GET    /medicaments/export/    → Export CSV de tous les médicaments actifs
    """

    serializer_class = MedicamentSerializer
    filterset_class = MedicamentFilter
    search_fields = ['nom', 'dci', 'dosage']
    ordering_fields = ['nom', 'prix_vente', 'stock_actuel', 'date_expiration']
    ordering = ['nom']

    def get_queryset(self):
        """Retourne uniquement les médicaments actifs."""
        return Medicament.objects.filter(
            est_actif=True
        ).select_related('categorie')

    def destroy(self, request, *args, **kwargs):
        """
        Soft delete : désactive le médicament au lieu de le supprimer.

        Positionne est_actif=False et retourne un status 204.
        """
        instance = self.get_object()
        instance.est_actif = False
        instance.save(update_fields=['est_actif'])
        return Response(status=status.HTTP_204_NO_CONTENT)

    @extend_schema(
        summary='Alertes de stock bas',
        description=(
            'Retourne la liste des médicaments actifs dont le stock_actuel '
            'est inférieur ou égal au stock_minimum (seuil de réapprovisionnement).'
        ),
        responses={200: MedicamentSerializer(many=True)},
        tags=['Médicaments'],
    )
    @action(detail=False, methods=['get'], url_path='alertes')
    def alertes(self, request):
        """
        Liste les médicaments dont le stock est inférieur ou égal au seuil minimum.

        Retourne uniquement les médicaments actifs en situation d'alerte
        de réapprovisionnement.
        """
        queryset = self.get_queryset().filter(
            stock_actuel__lte=F('stock_minimum')
        )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @extend_schema(
        summary='Exporter les médicaments en CSV',
        description=(
            'Génère et télécharge un fichier CSV contenant tous les médicaments '
            'actifs avec leurs informations complètes.'
        ),
        responses={200: OpenApiResponse(description='Fichier CSV des médicaments.')},
        tags=['Médicaments'],
    )
    @action(detail=False, methods=['get'], url_path='export')
    def export(self, request):
        """
        Exporte tous les médicaments actifs en CSV.

        Retourne un fichier CSV avec Content-Disposition: attachment
        et le nom pharmamanager_medicaments_<date>.csv.
        """
        today = timezone.now().strftime('%Y%m%d')
        filename = f'pharmamanager_medicaments_{today}.csv'

        response = HttpResponse(content_type='text/csv; charset=utf-8')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'

        # UTF-8 BOM for Excel compatibility
        response.write('\ufeff')

        writer = csv.writer(response)
        writer.writerow([
            'id', 'nom', 'dci', 'categorie', 'forme', 'dosage',
            'prix_achat', 'prix_vente', 'stock_actuel', 'stock_minimum',
            'date_expiration', 'ordonnance_requise', 'est_en_alerte', 'date_creation',
        ])

        queryset = self.get_queryset().order_by('nom')
        for med in queryset:
            writer.writerow([
                med.id,
                med.nom,
                med.dci,
                med.categorie.nom if med.categorie else '',
                med.forme,
                med.dosage,
                med.prix_achat,
                med.prix_vente,
                med.stock_actuel,
                med.stock_minimum,
                med.date_expiration,
                med.ordonnance_requise,
                med.est_en_alerte,
                med.date_creation,
            ])

        return response
