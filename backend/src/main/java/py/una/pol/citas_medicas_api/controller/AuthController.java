
package py.una.pol.citas_medicas_api.controller;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import py.una.pol.citas_medicas_api.dto.auth.LoginRequest;
import py.una.pol.citas_medicas_api.dto.auth.LoginResponse;
import py.una.pol.citas_medicas_api.dto.auth.UsuarioResponse;
import py.una.pol.citas_medicas_api.service.AuthService;

@RestController
@RequestMapping("/api/auth")
@Tag(
    name = "Autenticación",
    description = "Inicio de sesión y usuario autenticado"
)
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(
        summary = "Iniciar sesión",
        description = "Valida las credenciales y devuelve un token JWT"
    )
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }

    @GetMapping("/me")
    @Operation(
        summary = "Consultar usuario autenticado",
        description = "Devuelve los datos del usuario asociado al JWT"
    )
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<UsuarioResponse> me(
            Authentication authentication) {

        return ResponseEntity.ok(
            authService.obtenerUsuarioActual(
                authentication.getName()
            )
        );
    }
}
