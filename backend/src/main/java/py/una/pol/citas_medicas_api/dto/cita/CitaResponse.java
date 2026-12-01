
package py.una.pol.citas_medicas_api.dto.cita;

import java.time.LocalDateTime;
import py.una.pol.citas_medicas_api.enums.EstadoCita;

public record CitaResponse(

    Long id,

    Long medicoId,
    String medicoNombre,
    String medicoApellido,
    String medicoEspecialidad,

    Long pacienteId,
    String pacienteNombre,
    String pacienteApellido,

    LocalDateTime fechaHora,
    String motivo,
    EstadoCita estado

) {}
