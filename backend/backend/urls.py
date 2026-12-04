from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [

    path("admin/", admin.site.urls),

    path(
        "admin_mod/",
        include("admin_mod.urls")
    ),

    path(
        "office/",
        include("office.urls")
    ),

    path(
        "teacher/",
        include("teacher.urls")
    ),

    path(
        "student/",
         include("student.urls")
    ),
]


# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )