
package py.una.pol.citas_medicas_api.service;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import py.una.pol.citas_medicas_api.dto.medico.MedicoRequest;
import py.una.pol.citas_medicas_api.dto.medico.MedicoUpdateRequest;
import py.una.pol.citas_medicas_api.dto.medico.MedicoResponse;

import py.una.pol.citas_medicas_api.entity.Medico;
import py.una.pol.citas_medicas_api.entity.Usuario;

import py.una.pol.citas_medicas_api.enums.Rol;

import py.una.pol.citas_medicas_api.exception.BadRequestException;
import py.una.pol.citas_medicas_api.exception.ConflictException;
import py.una.pol.citas_medicas_api.exception.ResourceNotFoundException;

import py.una.pol.citas_medicas_api.repository.MedicoRepository;
import py.una.pol.citas_medicas_api.repository.UsuarioRepository;
import py.una.pol.citas_medicas_api.repository.CitaRepository;

@Service
@Transactional(readOnly = true)
public class MedicoService {

    private final MedicoRepository medicoRepository;

    private final UsuarioRepository usuarioRepository;

    private final CitaRepository citaRepository;

    private final PasswordEncoder passwordEncoder;

    public MedicoService(
            MedicoRepository medicoRepository,
            UsuarioRepository usuarioRepository,
            CitaRepository citaRepository,
            PasswordEncoder passwordEncoder) {

        this.medicoRepository = medicoRepository;
        this.usuarioRepository = usuarioRepository;
        this.citaRepository = citaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // LISTAR MEDICOS
    public List<MedicoResponse> listar() {

        return medicoRepository.findAll(
                    Sort.by("apellido", "nombre").ascending()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // CONSULTAR MEDICO POR ID
    public MedicoResponse obtenerPorId(Long id) {

        Medico medico = buscarMedico(id);

        return toResponse(medico);
    }

    // CREAR MEDICO
    @Transactional
    public MedicoResponse crear(MedicoRequest request) {

        String registroProfesional =
                request.registroProfesional().trim();

        String username =
                request.username().trim();

        // RN02: Registro profesional unico
        if (medicoRepository.existsByRegistroProfesional(
                registroProfesional)) {

            throw new ConflictException(
                "El registro profesional ya está registrado"
            );
        }

        // RN03: Username unico
        if (usuarioRepository.existsByUsername(username)) {

            throw new ConflictException(
                "El nombre de usuario ya está registrado"
            );
        }

        if (username.length() < 4) {

            throw new BadRequestException(
                "El nombre de usuario debe tener "
                + "al menos 4 caracteres"
            );
        }

        // BCrypt admite un maximo de 72 bytes
        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new BadRequestException(
                "La contraseña no puede superar los 72 bytes"
            );
        }

        // Crear usuario asociado
        Usuario usuario = new Usuario();

        usuario.setUsername(username);

        usuario.setPassword(
            passwordEncoder.encode(request.password())
        );

        usuario.setRol(Rol.MEDICO);

        usuario.setActivo(true);

        Usuario usuarioGuardado =
                usuarioRepository.save(usuario);

        // Crear medico
        Medico medico = new Medico();

        medico.setNombre(request.nombre().trim());

        medico.setApellido(request.apellido().trim());

        medico.setEspecialidad(
            request.especialidad().trim()
        );

        medico.setRegistroProfesional(
            registroProfesional
        );

        medico.setTelefono(
            normalizarTelefono(request.telefono())
        );

        medico.setUsuario(usuarioGuardado);

        Medico medicoGuardado =
                medicoRepository.save(medico);

        return toResponse(medicoGuardado);
    }

    // ACTUALIZAR MEDICO
    @Transactional
    public MedicoResponse actualizar(
            Long id,
            MedicoUpdateRequest request) {

        Medico medico = buscarMedico(id);

        String registroProfesional =
                request.registroProfesional().trim();

        // RN02: No duplicar el registro de otro medico
        if (medicoRepository
                .existsByRegistroProfesionalAndIdNot(
                    registroProfesional, id)) {

            throw new ConflictException(
                "El registro profesional pertenece a otro médico"
            );
        }

        medico.setNombre(request.nombre().trim());

        medico.setApellido(request.apellido().trim());

        medico.setEspecialidad(
            request.especialidad().trim()
        );

        medico.setRegistroProfesional(
            registroProfesional
        );

        medico.setTelefono(
            normalizarTelefono(request.telefono())
        );

        Medico medicoActualizado =
                medicoRepository.save(medico);

        return toResponse(medicoActualizado);
    }

    // ELIMINAR MEDICO
    @Transactional
    public void eliminar(Long id) {

        Medico medico = buscarMedico(id);

        // RN10: No eliminar medicos con citas asociadas
        if (citaRepository.existsByMedico_Id(id)) {

            throw new ConflictException(
                "No se puede eliminar el médico "
                + "porque tiene citas asociadas"
            );
        }

        Usuario usuario = medico.getUsuario();

        // Primero eliminar el medico
        medicoRepository.delete(medico);

        medicoRepository.flush();

        // Luego eliminar su cuenta de acceso
        usuarioRepository.delete(usuario);
    }

    // METODOS PRIVADOS

    private Medico buscarMedico(Long id) {

        return medicoRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Médico no encontrado con ID: " + id
                    )
                );
    }

    private String normalizarTelefono(String telefono) {

        if (telefono == null || telefono.isBlank()) {
            return null;
        }

        return telefono.trim();
    }

    private MedicoResponse toResponse(Medico medico) {

        Usuario usuario = medico.getUsuario();

        return new MedicoResponse(
                medico.getId(),
                medico.getNombre(),
                medico.getApellido(),
                medico.getEspecialidad(),
                medico.getRegistroProfesional(),
                medico.getTelefono(),
                usuario.getId(),
                usuario.getUsername(),
                usuario.isActivo()
        );
    }
}
