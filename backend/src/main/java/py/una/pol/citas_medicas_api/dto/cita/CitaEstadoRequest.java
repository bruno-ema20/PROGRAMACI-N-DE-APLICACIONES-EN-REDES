
package py.una.pol.citas_medicas_api.dto.cita;

import jakarta.validation.constraints.NotNull;
import py.una.pol.citas_medicas_api.enums.EstadoCita;

public record CitaEstadoRequest(

    @NotNull(message = "El estado es obligatorio")
    EstadoCita estado

) {}
