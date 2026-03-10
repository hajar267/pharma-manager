"""
Views for the Medicaments app.

Provides a ModelViewSet for CRUD operations on Medicament
with soft delete behavior on destroy.
"""

from rest_framework import status, viewsets
from rest_framework.response import Response

from apps.medicaments.models import Medicament
from apps.medicaments.serializers import MedicamentSerializer


class MedicamentViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des médicaments.

    Fournit les opérations CRUD avec soft delete :
    - GET    /medicaments/       → Liste paginée des médicaments actifs
    - POST   /medicaments/       → Créer un nouveau médicament
    - GET    /medicaments/{id}/  → Détail d'un médicament
    - PUT    /medicaments/{id}/  → Mise à jour complète
    - PATCH  /medicaments/{id}/  → Mise à jour partielle
    - DELETE /medicaments/{id}/  → Soft delete (est_actif=False)
    """

    serializer_class = MedicamentSerializer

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
