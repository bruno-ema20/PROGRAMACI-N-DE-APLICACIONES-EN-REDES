
package py.una.pol.citas_medicas_api.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import py.una.pol.citas_medicas_api.dto.paciente.PacienteRequest;
import py.una.pol.citas_medicas_api.dto.paciente.PacienteResponse;

import py.una.pol.citas_medicas_api.entity.Paciente;

import py.una.pol.citas_medicas_api.exception.ConflictException;
import py.una.pol.citas_medicas_api.exception.ResourceNotFoundException;

import py.una.pol.citas_medicas_api.repository.PacienteRepository;
import py.una.pol.citas_medicas_api.repository.CitaRepository;

@Service
@Transactional(readOnly = true)
public class PacienteService {

    private final PacienteRepository pacienteRepository;

    private final CitaRepository citaRepository;

    public PacienteService(
            PacienteRepository pacienteRepository,
            CitaRepository citaRepository) {

        this.pacienteRepository = pacienteRepository;
        this.citaRepository = citaRepository;
    }

    // LISTAR PACIENTES
    public List<PacienteResponse> listar() {

        return pacienteRepository.findAll(
                    Sort.by("apellido", "nombre").ascending()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // CONSULTAR PACIENTE POR ID
    public PacienteResponse obtenerPorId(Long id) {

        Paciente paciente = buscarPaciente(id);

        return toResponse(paciente);
    }

    // CREAR PACIENTE
    @Transactional
    public PacienteResponse crear(PacienteRequest request) {

        String cedula = request.cedula().trim();

        // RN01: Cedula unica
        if (pacienteRepository.existsByCedula(cedula)) {

            throw new ConflictException(
                "La cédula del paciente ya está registrada"
            );
        }

        Paciente paciente = new Paciente();

        asignarDatos(paciente, request);

        Paciente pacienteGuardado =
                pacienteRepository.save(paciente);

        return toResponse(pacienteGuardado);
    }

    // ACTUALIZAR PACIENTE
    @Transactional
    public PacienteResponse actualizar(
            Long id,
            PacienteRequest request) {

        Paciente paciente = buscarPaciente(id);

        String cedula = request.cedula().trim();

        // RN01: No duplicar cedula de otro paciente
        if (pacienteRepository.existsByCedulaAndIdNot(
                cedula, id)) {

            throw new ConflictException(
                "La cédula pertenece a otro paciente"
            );
        }

        asignarDatos(paciente, request);

        Paciente pacienteActualizado =
                pacienteRepository.save(paciente);

        return toResponse(pacienteActualizado);
    }

    // ELIMINAR PACIENTE
    @Transactional
    public void eliminar(Long id) {

        Paciente paciente = buscarPaciente(id);

        // RN10: No eliminar pacientes con citas asociadas
        if (citaRepository.existsByPaciente_Id(id)) {

            throw new ConflictException(
                "No se puede eliminar el paciente "
                + "porque tiene citas asociadas"
            );
        }

        pacienteRepository.delete(paciente);
    }

    // METODOS PRIVADOS

    private Paciente buscarPaciente(Long id) {

        return pacienteRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Paciente no encontrado con ID: " + id
                    )
                );
    }

    private void asignarDatos(
            Paciente paciente,
            PacienteRequest request) {

        paciente.setNombre(
            request.nombre().trim()
        );

        paciente.setApellido(
            request.apellido().trim()
        );

        paciente.setCedula(
            request.cedula().trim()
        );

        paciente.setTelefono(
            request.telefono().trim()
        );

        paciente.setFechaNacimiento(
            request.fechaNacimiento()
        );
    }

    private PacienteResponse toResponse(
            Paciente paciente) {

        return new PacienteResponse(
                paciente.getId(),
                paciente.getNombre(),
                paciente.getApellido(),
                paciente.getCedula(),
                paciente.getTelefono(),
                paciente.getFechaNacimiento()
        );
    }
}
