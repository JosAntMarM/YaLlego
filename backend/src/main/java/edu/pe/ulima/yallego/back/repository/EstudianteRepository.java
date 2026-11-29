// EstudianteRepository.java
package edu.pe.ulima.yallego.back.repository;

import edu.pe.ulima.yallego.back.model.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {
    Optional<Estudiante> findByCorreoInstitucional(String correo);
    Optional<Estudiante> findByTokenSesion(String token);
    boolean existsByCorreoInstitucional(String correo);
}