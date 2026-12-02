
package py.una.pol.citas_medicas_api.controller;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import py.una.pol.citas_medicas_api.dto.cita.CitaRequest;
import py.una.pol.citas_medicas_api.dto.cita.CitaResponse;
import py.una.pol.citas_medicas_api.dto.cita.CitaEstadoRequest;

import py.una.pol.citas_medicas_api.service.CitaService;

@RestController
@RequestMapping("/api/citas")
@SecurityRequirement(name = "bearerAuth")
@Tag(
    name = "Citas médicas",
    description = "Gestión y seguimiento de citas médicas"
)
public class CitaController {

    private final CitaService citaService;

    public CitaController(CitaService citaService) {

        this.citaService = citaService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Listar todas las citas médicas")
    public ResponseEntity<List<CitaResponse>> listar() {

        return ResponseEntity.ok(
            citaService.listar()
        );
    }

    @GetMapping("/mis-citas")
    @PreAuthorize("hasRole('MEDICO')")
    @Operation(
        summary = "Listar las citas del médico autenticado"
    )
    public ResponseEntity<List<CitaResponse>> misCitas(
            Authentication authentication) {

        return ResponseEntity.ok(
            citaService.listarMisCitas(authentication)
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MEDICO')")
    @Operation(summary = "Consultar una cita por ID")
    public ResponseEntity<CitaResponse> obtenerPorId(
            @PathVariable("id") Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
            citaService.obtenerPorId(id, authentication)
        );
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Registrar una cita médica")
    public ResponseEntity<CitaResponse> crear(
            @Valid @RequestBody CitaRequest request) {

        CitaResponse cita = citaService.crear(request);

        URI location = URI.create(
            "/api/citas/" + cita.id()
        );

        return ResponseEntity
                .created(location)
                .body(cita);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Actualizar o reprogramar una cita")
    public ResponseEntity<CitaResponse> actualizar(
            @PathVariable("id") Long id,
            @Valid @RequestBody CitaRequest request) {

        return ResponseEntity.ok(
            citaService.actualizar(id, request)
        );
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAnyRole('ADMIN', 'MEDICO')")
    @Operation(
        summary = "Cambiar el estado de una cita",
        description = "ADMIN puede atender o cancelar. "
                    + "MEDICO solo puede atender sus propias citas."
    )
    public ResponseEntity<CitaResponse> cambiarEstado(
            @PathVariable("id") Long id,
            @Valid @RequestBody CitaEstadoRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
            citaService.cambiarEstado(
                id,
                request,
                authentication
            )
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
        summary = "Eliminar una cita",
        description = "Solo permite eliminar citas "
                    + "pendientes o canceladas"
    )
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        citaService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
