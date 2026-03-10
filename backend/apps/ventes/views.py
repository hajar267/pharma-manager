"""
Views for the Ventes app.

Provides a ViewSet for sale operations including creation
with nested line items and sale cancellation.
"""

from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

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
