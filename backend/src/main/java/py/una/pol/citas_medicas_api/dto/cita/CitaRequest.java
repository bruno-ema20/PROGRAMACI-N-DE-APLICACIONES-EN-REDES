
package py.una.pol.citas_medicas_api.dto.cita;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record CitaRequest(

    @NotNull(message = "El médico es obligatorio")
    @Positive(message = "El identificador del médico no es válido")
    Long medicoId,

    @NotNull(message = "El paciente es obligatorio")
    @Positive(message = "El identificador del paciente no es válido")
    Long pacienteId,

    @NotNull(message = "La fecha y hora son obligatorias")
    @Future(message = "La cita debe programarse en una fecha futura")
    LocalDateTime fechaHora,

    @NotBlank(message = "El motivo de la cita es obligatorio")
    @Size(max = 255)
    String motivo

) {}
