from django.conf import settings
from django.http import FileResponse, HttpResponse, JsonResponse


def health(request):
    return JsonResponse({
        'status': 'ok',
        'service': 'TrendyFace Django Backend',
    })


def spa(request):
    index_file = settings.BASE_DIR / 'frontend' / 'dist' / 'index.html'
    if not index_file.exists():
        return HttpResponse(
            'Frontend build not found. Run "npm run build" in frontend/.',
            status=503,
            content_type='text/plain',
        )
    return FileResponse(open(index_file, 'rb'), content_type='text/html; charset=utf-8')



