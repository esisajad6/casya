from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import ConsultationRequest
from .serializers import ConsultationRequestSerializer


class ConsultationRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ConsultationRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return ConsultationRequest.objects.select_related("user").all()
        return ConsultationRequest.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ConsultationRequestDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ConsultationRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return ConsultationRequest.objects.select_related("user").all()
        return ConsultationRequest.objects.filter(user=self.request.user)

    def update(self, request, *args, **kwargs):
        if not request.user.is_staff:
            raise PermissionDenied("فقط مدیر حق ویرایش مشاوره را دارد.")
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        if not request.user.is_staff:
            raise PermissionDenied("فقط مدیر حق ویرایش مشاوره را دارد.")
        return super().partial_update(request, *args, **kwargs)
