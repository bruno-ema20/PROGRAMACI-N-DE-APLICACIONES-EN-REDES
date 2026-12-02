
package py.una.pol.citas_medicas_api.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import py.una.pol.citas_medicas_api.dto.cita.CitaRequest;
import py.una.pol.citas_medicas_api.dto.cita.CitaResponse;
import py.una.pol.citas_medicas_api.dto.cita.CitaEstadoRequest;

import py.una.pol.citas_medicas_api.entity.Cita;
import py.una.pol.citas_medicas_api.entity.Medico;
import py.una.pol.citas_medicas_api.entity.Paciente;

import py.una.pol.citas_medicas_api.enums.EstadoCita;

import py.una.pol.citas_medicas_api.exception.BadRequestException;
import py.una.pol.citas_medicas_api.exception.ConflictException;
import py.una.pol.citas_medicas_api.exception.ResourceNotFoundException;

import py.una.pol.citas_medicas_api.repository.CitaRepository;
import py.una.pol.citas_medicas_api.repository.MedicoRepository;
import py.una.pol.citas_medicas_api.repository.PacienteRepository;

@Service
@Transactional(readOnly = true)
public class CitaService {

    private final CitaRepository citaRepository;
    private final MedicoRepository medicoRepository;
    private final PacienteRepository pacienteRepository;

    public CitaService(
            CitaRepository citaRepository,
            MedicoRepository medicoRepository,
            PacienteRepository pacienteRepository) {

        this.citaRepository = citaRepository;
        this.medicoRepository = medicoRepository;
        this.pacienteRepository = pacienteRepository;
    }

    // LISTAR TODAS LAS CITAS
    public List<CitaResponse> listar() {

        return citaRepository.findAllByOrderByFechaHoraAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // CONSULTAR CITA POR ID
    public CitaResponse obtenerPorId(
            Long id,
            Authentication authentication) {

        Cita cita = buscarCita(id);

        validarAcceso(cita, authentication);

        return toResponse(cita);
    }

    // LISTAR CITAS DEL MEDICO AUTENTICADO
    public List<CitaResponse> listarMisCitas(
            Authentication authentication) {

        Medico medico = medicoRepository
                .findByUsuario_Username(authentication.getName())
                .orElseThrow(() ->
                    new AccessDeniedException(
                        "El usuario no tiene un médico asociado"
                    )
                );

        return citaRepository
                .findByMedico_IdOrderByFechaHoraAsc(
                    medico.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // REGISTRAR CITA
    @Transactional
    public CitaResponse crear(CitaRequest request) {

        // RN04: Medico y paciente existentes
        Medico medico = buscarMedico(request.medicoId());

        Paciente paciente = buscarPaciente(
            request.pacienteId()
        );

        // RN05 y RN06
        validarFechaHora(request.fechaHora());

        validarDisponibilidad(
            medico.getId(),
            request.fechaHora(),
            null
        );

        Cita cita = new Cita();

        cita.setMedico(medico);
        cita.setPaciente(paciente);
        cita.setFechaHora(request.fechaHora());
        cita.setMotivo(request.motivo().trim());

        // RN07: Estado inicial obligatorio
        cita.setEstado(EstadoCita.PENDIENTE);

        Cita citaGuardada =
                citaRepository.saveAndFlush(cita);

        return toResponse(citaGuardada);
    }

    // ACTUALIZAR O REPROGRAMAR CITA
    @Transactional
    public CitaResponse actualizar(
            Long id,
            CitaRequest request) {

        Cita cita = buscarCitaParaActualizar(id);

        // RN08: Solo citas pendientes
        validarPendiente(cita);

        Medico medico = buscarMedico(request.medicoId());

        Paciente paciente = buscarPaciente(
            request.pacienteId()
        );

        validarFechaHora(request.fechaHora());

        validarDisponibilidad(
            medico.getId(),
            request.fechaHora(),
            id
        );

        cita.setMedico(medico);
        cita.setPaciente(paciente);
        cita.setFechaHora(request.fechaHora());
        cita.setMotivo(request.motivo().trim());

        Cita citaActualizada =
                citaRepository.saveAndFlush(cita);

        return toResponse(citaActualizada);
    }

    // CAMBIAR ESTADO
    @Transactional
    public CitaResponse cambiarEstado(
            Long id,
            CitaEstadoRequest request,
            Authentication authentication) {

        Cita cita = buscarCitaParaActualizar(id);

        // RN09: Validar propiedad de la cita
        validarAcceso(cita, authentication);

        EstadoCita nuevoEstado = request.estado();

        // El medico solo puede atender sus citas
        if (!esAdmin(authentication)
                && nuevoEstado != EstadoCita.ATENDIDA) {

            throw new AccessDeniedException(
                "El médico solamente puede marcar "
                + "sus citas como atendidas"
            );
        }

        // RN08: Solo citas pendientes
        validarPendiente(cita);

        if (nuevoEstado != EstadoCita.ATENDIDA
                && nuevoEstado != EstadoCita.CANCELADA) {

            throw new BadRequestException(
                "El nuevo estado debe ser "
                + "ATENDIDA o CANCELADA"
            );
        }

        cita.setEstado(nuevoEstado);

        Cita citaActualizada =
                citaRepository.saveAndFlush(cita);

        return toResponse(citaActualizada);
    }

    // ELIMINAR CITA
    @Transactional
    public void eliminar(Long id) {

        Cita cita = buscarCitaParaActualizar(id);

        // RN11: No eliminar citas atendidas
        if (cita.getEstado() == EstadoCita.ATENDIDA) {

            throw new ConflictException(
                "No se puede eliminar una cita atendida"
            );
        }

        citaRepository.delete(cita);
    }

    // METODOS PRIVADOS

    private Cita buscarCita(Long id) {

        return citaRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Cita no encontrada con ID: " + id
                    )
                );
    }

    private Cita buscarCitaParaActualizar(Long id) {

        return citaRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Cita no encontrada con ID: " + id
                    )
                );
    }

    private Medico buscarMedico(Long id) {

        return medicoRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Médico no encontrado con ID: " + id
                    )
                );
    }

    private Paciente buscarPaciente(Long id) {

        return pacienteRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Paciente no encontrado con ID: " + id
                    )
                );
    }

    private void validarFechaHora(
            LocalDateTime fechaHora) {

        // RN05: No permitir fechas pasadas
        if (!fechaHora.isAfter(LocalDateTime.now())) {

            throw new BadRequestException(
                "La fecha y hora de la cita "
                + "deben ser futuras"
            );
        }

        // RN06: Turnos de 30 minutos
        int minuto = fechaHora.getMinute();

        if ((minuto != 0 && minuto != 30)
                || fechaHora.getSecond() != 0
                || fechaHora.getNano() != 0) {

            throw new BadRequestException(
                "Las citas deben comenzar en horarios "
                + "de 30 minutos, por ejemplo 09:00 o 09:30"
            );
        }
    }

    private void validarDisponibilidad(
            Long medicoId,
            LocalDateTime fechaHora,
            Long citaId) {

        boolean ocupado;

        if (citaId == null) {

            ocupado = citaRepository
                .existsByMedico_IdAndFechaHoraAndEstadoNot(
                    medicoId,
                    fechaHora,
                    EstadoCita.CANCELADA
                );

        } else {

            ocupado = citaRepository
                .existsByMedico_IdAndFechaHoraAndEstadoNotAndIdNot(
                    medicoId,
                    fechaHora,
                    EstadoCita.CANCELADA,
                    citaId
                );
        }

        if (ocupado) {

            throw new ConflictException(
                "El médico ya tiene una cita "
                + "en la fecha y hora seleccionadas"
            );
        }
    }

    private void validarPendiente(Cita cita) {

        if (cita.getEstado() != EstadoCita.PENDIENTE) {

            throw new ConflictException(
                "Solo se pueden modificar citas pendientes"
            );
        }
    }

    private boolean esAdmin(
            Authentication authentication) {

        return authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                    authority.getAuthority()
                        .equals("ROLE_ADMIN")
                );
    }

    private void validarAcceso(
            Cita cita,
            Authentication authentication) {

        if (esAdmin(authentication)) {

            return;
        }

        boolean esMedico = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                    authority.getAuthority()
                        .equals("ROLE_MEDICO")
                );

        if (!esMedico) {

            throw new AccessDeniedException(
                "No tienes permisos para consultar esta cita"
            );
        }

        String usernameMedico = cita.getMedico()
                .getUsuario()
                .getUsername();

        if (!usernameMedico.equals(
                authentication.getName())) {

            throw new AccessDeniedException(
                "No tienes permisos para acceder "
                + "a citas de otros médicos"
            );
        }
    }

    private CitaResponse toResponse(Cita cita) {

        return new CitaResponse(
                cita.getId(),
                cita.getMedico().getId(),
                cita.getMedico().getNombre(),
                cita.getMedico().getApellido(),
                cita.getMedico().getEspecialidad(),
                cita.getPaciente().getId(),
                cita.getPaciente().getNombre(),
                cita.getPaciente().getApellido(),
                cita.getFechaHora(),
                cita.getMotivo(),
                cita.getEstado()
        );
    }
}
