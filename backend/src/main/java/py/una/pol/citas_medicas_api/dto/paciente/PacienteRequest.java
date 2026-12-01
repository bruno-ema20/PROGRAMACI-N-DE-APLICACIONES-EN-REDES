
package py.una.pol.citas_medicas_api.dto.paciente;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PacienteRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 80)
    String nombre,

    @NotBlank(message = "El apellido es obligatorio")
    @Size(max = 80)
    String apellido,

    @NotBlank(message = "La cédula es obligatoria")
    @Size(max = 20)
    String cedula,

    @NotBlank(message = "El teléfono es obligatorio")
    @Size(max = 20)
    String telefono,

    @NotNull(message = "La fecha de nacimiento es obligatoria")
    @PastOrPresent(
        message = "La fecha de nacimiento no puede ser futura"
    )
    LocalDate fechaNacimiento

) {}
