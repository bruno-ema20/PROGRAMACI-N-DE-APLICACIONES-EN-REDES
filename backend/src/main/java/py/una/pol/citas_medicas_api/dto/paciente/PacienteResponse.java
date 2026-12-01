
package py.una.pol.citas_medicas_api.dto.paciente;

import java.time.LocalDate;

public record PacienteResponse(

    Long id,
    String nombre,
    String apellido,
    String cedula,
    String telefono,
    LocalDate fechaNacimiento

) {}
