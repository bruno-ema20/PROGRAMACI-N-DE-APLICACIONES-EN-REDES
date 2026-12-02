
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

import py.una.pol.citas_medicas_api.dto.paciente.PacienteRequest;
import py.una.pol.citas_medicas_api.dto.paciente.PacienteResponse;

import py.una.pol.citas_medicas_api.service.PacienteService;

@RestController
@RequestMapping("/api/pacientes")
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(
    name = "Pacientes",
    description = "Gestión de pacientes del sistema"
)
public class PacienteController {

    private final PacienteService pacienteService;

    public PacienteController(
            PacienteService pacienteService) {

        this.pacienteService = pacienteService;
    }

    @GetMapping
    @Operation(summary = "Listar todos los pacientes")
    public ResponseEntity<List<PacienteResponse>> listar() {

        return ResponseEntity.ok(
            pacienteService.listar()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar un paciente por ID")
    public ResponseEntity<PacienteResponse> obtenerPorId(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
            pacienteService.obtenerPorId(id)
        );
    }

    @PostMapping
    @Operation(summary = "Registrar un paciente")
    public ResponseEntity<PacienteResponse> crear(
            @Valid @RequestBody PacienteRequest request) {

        PacienteResponse paciente =
                pacienteService.crear(request);

        URI location = URI.create(
            "/api/pacientes/" + paciente.id()
        );

        return ResponseEntity
                .created(location)
                .body(paciente);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar datos de un paciente")
    public ResponseEntity<PacienteResponse> actualizar(
            @PathVariable("id") Long id,
            @Valid @RequestBody PacienteRequest request) {

        return ResponseEntity.ok(
            pacienteService.actualizar(id, request)
        );
    }

    @DeleteMapping("/{id}")
    @Operation(
        summary = "Eliminar un paciente",
        description = "Elimina el paciente si no tiene "
                    + "citas asociadas"
    )
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        pacienteService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
