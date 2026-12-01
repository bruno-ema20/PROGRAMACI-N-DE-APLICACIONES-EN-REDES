
package py.una.pol.citas_medicas_api.service;

import java.nio.charset.StandardCharsets;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import py.una.pol.citas_medicas_api.dto.auth.LoginRequest;
import py.una.pol.citas_medicas_api.dto.auth.LoginResponse;
import py.una.pol.citas_medicas_api.dto.auth.UsuarioResponse;

import py.una.pol.citas_medicas_api.entity.Usuario;
import py.una.pol.citas_medicas_api.repository.UsuarioRepository;
import py.una.pol.citas_medicas_api.security.JwtService;

@Service
@Transactional(readOnly = true)
public class AuthService {

    private final AuthenticationManager authenticationManager;

    private final UsuarioRepository usuarioRepository;

    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UsuarioRepository usuarioRepository,
            JwtService jwtService) {

        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new BadCredentialsException(
                "Credenciales inválidas"
            );
        }

        Authentication authentication =
                authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                        request.username().trim(),
                        request.password()
                    )
                );

        Usuario usuario = usuarioRepository
                .findByUsername(authentication.getName())
                .orElseThrow(() ->
                    new BadCredentialsException(
                        "Credenciales inválidas"
                    )
                );

        if (!usuario.isActivo()) {
            throw new BadCredentialsException(
                "Credenciales inválidas"
            );
        }

        String token = jwtService.generateToken(usuario);

        return new LoginResponse(
                token,
                "Bearer",
                usuario.getId(),
                usuario.getUsername(),
                usuario.getRol(),
                jwtService.getExpiration() / 1000
        );
    }

    public UsuarioResponse obtenerUsuarioActual(
            String username) {

        Usuario usuario = usuarioRepository
                .findByUsername(username)
                .orElseThrow(() ->
                    new BadCredentialsException(
                        "Usuario no autenticado"
                    )
                );

        if (!usuario.isActivo()) {
            throw new BadCredentialsException(
                "Usuario no autenticado"
            );
        }

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getUsername(),
                usuario.getRol(),
                usuario.isActivo()
        );
    }
}
