from django.utils.deprecation import MiddlewareMixin
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed

class JWTAuthenticationMiddleware(MiddlewareMixin):
    """
    Universally binds DRF JWT Bearer Tokens directly to the pure Django request payload.
    This solves the catastrophic FSD breakage where legacy @login_required native
    views were rejecting valid React Axios tokens and defaulting to 302 HTML redirects.
    """
    def process_request(self, request):
        if 'HTTP_AUTHORIZATION' in request.META:
            try:
                auth = JWTAuthentication()
                auth_tuple = auth.authenticate(request)
                if auth_tuple:
                    request.user, request.auth = auth_tuple
            except AuthenticationFailed:
                pass
        return None
