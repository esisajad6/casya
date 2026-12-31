from rest_framework import generics, permissions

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

    def perform_update(self, serializer):
        # کاربر عادی حق تغییر وضعیت ندارد؛ فقط Staff/سوپریوزر
        if not self.request.user.is_staff:
            serializer.validated_data.pop("status", None)
        serializer.save()
