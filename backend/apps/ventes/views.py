"""
Views for the Ventes app.

Provides a ViewSet for sale operations including creation
with nested line items and sale cancellation.
"""

from django.db import models
from django.db.models import Sum
from django.utils import timezone

from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.medicaments.models import Medicament
from apps.ventes.models import Vente
from apps.ventes.serializers import VenteCreateSerializer, VenteSerializer
from apps.ventes.services import cancel_sale


class VenteViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """
    ViewSet pour la gestion des ventes.

    Opérations disponibles :
    - GET    /ventes/              → Historique paginé des ventes
    - POST   /ventes/              → Créer une vente avec lignes
    - GET    /ventes/{id}/         → Détail d'une vente
    - POST   /ventes/{id}/annuler/ → Annuler une vente
    """

    queryset = Vente.objects.prefetch_related(
        'lignes', 'lignes__medicament'
    ).all()

    def get_serializer_class(self):
        """Retourne le serializer approprié selon l'action."""
        if self.action == 'create':
            return VenteCreateSerializer
        return VenteSerializer

    @extend_schema(
        summary='Créer une vente',
        description=(
            'Crée une vente avec ses lignes. Déduit automatiquement le stock '
            'de chaque médicament. Génère une référence unique VNT-YYYY-NNNN. '
            'Toute l\'opération est atomique : en cas d\'erreur, aucun stock n\'est modifié.'
        ),
        request=VenteCreateSerializer,
        responses={201: VenteSerializer},
        tags=['Ventes'],
    )
    def create(self, request, *args, **kwargs):
        """
        Crée une vente avec ses lignes et déduit les stocks.

        Utilise VenteCreateSerializer pour la validation et délègue
        la logique métier au service layer.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vente = serializer.save()
        # Return the full vente with nested lignes
        output_serializer = VenteSerializer(vente)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    @extend_schema(
        summary='Statistiques du tableau de bord',
        description=(
            'Retourne les indicateurs clés pour le tableau de bord : '
            'nombre total de médicaments actifs, médicaments en alerte de stock, '
            'ventes complétées aujourd\'hui, et chiffre d\'affaires du jour.'
        ),
        responses={200: None},
        tags=['Ventes'],
    )
    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        """Retourne les statistiques agrégées pour le tableau de bord."""
        today = timezone.now().date()

        total_medicaments = Medicament.objects.filter(est_actif=True).count()

        alertes_stock = Medicament.objects.filter(
            est_actif=True,
            stock_actuel__lte=models.F('stock_minimum'),
        ).count()

        ventes_du_jour = Vente.objects.filter(
            date_vente__date=today,
            statut=Vente.Statut.COMPLETEE,
        )

        ventes_aujourdhui = ventes_du_jour.count()

        chiffre_affaire = ventes_du_jour.aggregate(
            total=Sum('total_ttc')
        )['total'] or 0

        return Response({
            'total_medicaments': total_medicaments,
            'alertes_stock': alertes_stock,
            'ventes_aujourdhui': ventes_aujourdhui,
            'chiffre_affaire_aujourdhui': f'{chiffre_affaire:.2f}',
        })

    @extend_schema(
        summary='Annuler une vente',
        description=(
            'Annule une vente dont le statut est COMPLETEE et restaure '
            'les stocks de tous les médicaments concernés. '
            'Retourne 400 si la vente est déjà annulée.'
        ),
        request=None,
        responses={
            200: VenteSerializer,
            400: OpenApiResponse(description='La vente ne peut pas être annulée.'),
        },
        tags=['Ventes'],
    )
    @action(detail=True, methods=['post'], url_path='annuler')
    def annuler(self, request, pk=None):
        """
        Annule une vente et restaure les stocks des médicaments.

        Seules les ventes avec le statut COMPLETEE peuvent être annulées.
        """
        vente = self.get_object()
        vente = cancel_sale(vente)
        serializer = VenteSerializer(vente)
        return Response(serializer.data, status=status.HTTP_200_OK)
