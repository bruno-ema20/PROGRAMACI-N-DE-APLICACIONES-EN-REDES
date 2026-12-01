
package py.una.pol.citas_medicas_api.security;

import java.io.IOException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

@Component
public class JwtAuthenticationEntryPoint
        implements AuthenticationEntryPoint {

    private final SecurityErrorWriter errorWriter;

    public JwtAuthenticationEntryPoint(
            SecurityErrorWriter errorWriter) {

        this.errorWriter = errorWriter;
    }

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException)
            throws IOException {

        response.setHeader(
                "WWW-Authenticate",
                "Bearer"
        );

        errorWriter.write(
                request,
                response,
                HttpStatus.UNAUTHORIZED,
                "Autenticación requerida o token inválido"
        );
    }
}
