
package py.una.pol.citas_medicas_api.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import py.una.pol.citas_medicas_api.entity.Cita;
import py.una.pol.citas_medicas_api.enums.EstadoCita;

public interface CitaRepository
        extends JpaRepository<Cita, Long> {

    List<Cita> findAllByOrderByFechaHoraAsc();

    List<Cita> findByMedico_IdOrderByFechaHoraAsc(
            Long medicoId);

    boolean existsByMedico_Id(Long medicoId);

    boolean existsByPaciente_Id(Long pacienteId);

    boolean existsByMedico_IdAndFechaHoraAndEstadoNot(
            Long medicoId,
            LocalDateTime fechaHora,
            EstadoCita estado);

    boolean existsByMedico_IdAndFechaHoraAndEstadoNotAndIdNot(
            Long medicoId,
            LocalDateTime fechaHora,
            EstadoCita estado,
            Long id);

    // Bloqueo para operaciones de escritura
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Cita c WHERE c.id = :id")
    Optional<Cita> findByIdForUpdate(
            @Param("id") Long id);
}
