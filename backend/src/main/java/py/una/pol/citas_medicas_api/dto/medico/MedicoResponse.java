
package py.una.pol.citas_medicas_api.dto.medico;

public record MedicoResponse(

    Long id,
    String nombre,
    String apellido,
    String especialidad,
    String registroProfesional,
    String telefono,
    Long usuarioId,
    String username,
    boolean activo

) {}
