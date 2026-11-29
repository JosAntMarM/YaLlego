// VehiculoRepository.java
package edu.pe.ulima.yallego.back.repository;

import edu.pe.ulima.yallego.back.model.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {
    List<Vehiculo> findByConductorId(Long conductorId);
    boolean existsByPlaca(String placa);
}