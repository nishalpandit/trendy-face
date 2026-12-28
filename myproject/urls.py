"""
URL configuration for myproject project.
"""
from django.conf import settings
from django.contrib import admin
from django.contrib.staticfiles.urls import staticfiles_urlpatterns
from django.http import HttpResponse
from django.urls import include, path, re_path
from django.views.static import serve

DIST_DIR = settings.BASE_DIR / 'frontend' / 'dist'


def serve_logo(request):
    logo_file = DIST_DIR / 'logo.png'
    if logo_file.exists():
        return serve(request, 'logo.png', document_root=DIST_DIR)
    return HttpResponse(status=204)


urlpatterns = [
    path('admin/', admin.site.urls),
]

urlpatterns += staticfiles_urlpatterns()

# Serve built Vite SPA assets and public files from frontend/dist
urlpatterns += [
    re_path(r'^assets/(?P<path>.*)$', serve, {'document_root': DIST_DIR / 'assets'}),
    re_path(r'^photos/(?P<path>.*)$', serve, {'document_root': DIST_DIR / 'photos'}),
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': DIST_DIR / 'media'}),
    re_path(r'^ritual/(?P<path>.*)$', serve, {'document_root': DIST_DIR / 'ritual'}),
    re_path(r'^(?:logo\.png|favicon\.ico)$', serve_logo),
]

urlpatterns += [
    path('', include('myapp.urls')),
]
