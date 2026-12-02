
package py.una.pol.citas_medicas_api.controller;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import py.una.pol.citas_medicas_api.dto.medico.MedicoRequest;
import py.una.pol.citas_medicas_api.dto.medico.MedicoUpdateRequest;
import py.una.pol.citas_medicas_api.dto.medico.MedicoResponse;

import py.una.pol.citas_medicas_api.service.MedicoService;

@RestController
@RequestMapping("/api/medicos")
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(
    name = "Médicos",
    description = "Gestión de médicos y sus cuentas de acceso"
)
public class MedicoController {

    private final MedicoService medicoService;

    public MedicoController(MedicoService medicoService) {

        this.medicoService = medicoService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los médicos")
    public ResponseEntity<List<MedicoResponse>> listar() {

        return ResponseEntity.ok(
            medicoService.listar()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar un médico por ID")
    public ResponseEntity<MedicoResponse> obtenerPorId(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
            medicoService.obtenerPorId(id)
        );
    }

    @PostMapping
    @Operation(
        summary = "Registrar un médico",
        description = "Crea el médico y su cuenta de usuario"
    )
    public ResponseEntity<MedicoResponse> crear(
            @Valid @RequestBody MedicoRequest request) {

        MedicoResponse medico =
                medicoService.crear(request);

        URI location = URI.create(
            "/api/medicos/" + medico.id()
        );

        return ResponseEntity
                .created(location)
                .body(medico);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar datos de un médico")
    public ResponseEntity<MedicoResponse> actualizar(
            @PathVariable("id") Long id,
            @Valid @RequestBody MedicoUpdateRequest request) {

        return ResponseEntity.ok(
            medicoService.actualizar(id, request)
        );
    }

    @DeleteMapping("/{id}")
    @Operation(
        summary = "Eliminar un médico",
        description = "Elimina el médico y su usuario "
                    + "si no tiene citas asociadas"
    )
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        medicoService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
