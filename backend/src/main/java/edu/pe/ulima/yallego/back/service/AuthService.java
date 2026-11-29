// AuthService.java
package edu.pe.ulima.yallego.back.service;

import edu.pe.ulima.yallego.back.dto.AuthDtos.*;
import edu.pe.ulima.yallego.back.model.*;
import edu.pe.ulima.yallego.back.repository.EstudianteRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AuthService {
    private static final Map<String, String> DOMINIOS_UNI = Map.of(
        "aloe.ulima.edu.pe", "Universidad de Lima",
        "ulima.edu.pe", "Universidad de Lima",
        "pucp.edu.pe", "PUCP",
        "upc.edu.pe", "UPC"
    );

    private final EstudianteRepository repo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(EstudianteRepository repo) {
        this.repo = repo;
    }

    public Map<String, Object> registrar(RegistroRequest req) {
        if (req.correo() == null || req.correo().isBlank() || req.password() == null || req.password().isBlank() || req.rol() == null) {
            throw new IllegalArgumentException("Complete todos los campos obligatorios");
        }
        if (!req.aceptaTerminos()) {
            throw new IllegalArgumentException("Debe aceptar los términos y condiciones");
        }
        if (req.password().length() < 8) {
            throw new IllegalArgumentException("La contraseña debe tener al menos 8 caracteres");
        }
        String correo = req.correo().trim().toLowerCase();
        String[] partes = correo.split("@");
        if (partes.length != 2 || !DOMINIOS_UNI.containsKey(partes[1])) {
            throw new IllegalArgumentException("Debe ingresar un correo institucional válido");
        }
        if (repo.existsByCorreoInstitucional(correo)) {
            throw new IllegalArgumentException("El correo ya se encuentra registrado");
        }

        String codigo = String.format("%06d", new Random().nextInt(1_000_000));
        Estudiante est = new Estudiante();
        est.setCorreoInstitucional(correo);
        est.setUniversidad(DOMINIOS_UNI.get(partes[1]));
        est.setNombreCompleto(derivarNombre(partes[0]));
        est.setPasswordHash(encoder.encode(req.password()));
        est.setRol(Rol.valueOf(req.rol().toUpperCase()));
        est.setCodigoVerificacion(codigo);
        est.setVerificado(false);
        repo.save(est);

        // En entorno local se imprime en consola y se devuelve para facilitar pruebas del Sprint 1
        System.out.println("[YaLlego!] Código de verificación para " + correo + ": " + codigo);

        return Map.of(
            "mensaje", "Te hemos enviado un código de verificación a tu correo, ingrésalo aquí",
            "codigoDemo", codigo,
            "nombreCompleto", est.getNombreCompleto(),
            "universidad", est.getUniversidad()
        );
    }

    public Map<String, Object> verificarCodigo(VerificarRequest req) {
        Estudiante est = repo.findByCorreoInstitucional(req.correo().trim().toLowerCase())
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        if (est.getCodigoVerificacion() == null || !est.getCodigoVerificacion().equals(req.codigo())) {
            throw new IllegalArgumentException("El código de verificación es incorrecto");
        }
        est.setVerificado(true);
        est.setCodigoVerificacion(null);
        est.setTokenSesion(UUID.randomUUID().toString());
        repo.save(est);

        return construirRespuestaSesion(est, "Cuenta verificada con éxito");
    }

    public Map<String, Object> iniciarSesion(LoginRequest req) {
        if (req.correo() == null || req.correo().isBlank() || req.password() == null || req.password().isBlank()) {
            throw new IllegalArgumentException("Complete todos los campos obligatorios");
        }
        Estudiante est = repo.findByCorreoInstitucional(req.correo().trim().toLowerCase())
            .orElseThrow(() -> new IllegalArgumentException("Credenciales incorrectas"));

        if (est.isBloqueado()) {
            throw new IllegalStateException("Cuenta bloqueada tras 5 intentos fallidos. Contacte soporte o recupere su contraseña.");
        }
        if (!est.isVerificado()) {
            throw new IllegalArgumentException("Debe verificar su correo institucional antes de iniciar sesión");
        }
        if (!encoder.matches(req.password(), est.getPasswordHash())) {
            int intentos = est.getIntentosFallidos() + 1;
            est.setIntentosFallidos(intentos);
            if (intentos >= 5) {
                est.setBloqueado(true);
                repo.save(est);
                throw new IllegalStateException("Cuenta bloqueada tras 5 intentos fallidos.");
            }
            repo.save(est);
            int restantes = 5 - intentos;
            throw new IllegalArgumentException("Credenciales incorrectas. Te quedan " + restantes + " intento(s).");
        }

        est.setIntentosFallidos(0);
        est.setTokenSesion(UUID.randomUUID().toString());
        repo.save(est);
        return construirRespuestaSesion(est, "Inicio de sesión exitoso");
    }

    public void cerrarSesion(String token) {
        if (token == null || token.isBlank()) return;
        repo.findByTokenSesion(token).ifPresent(est -> {
            est.setTokenSesion(null);
            repo.save(est);
        });
    }

    public Estudiante validarToken(String token) {
        if (token == null || token.isBlank()) {
            throw new SecurityException("Sesión no válida");
        }
        return repo.findByTokenSesion(token)
            .orElseThrow(() -> new SecurityException("Sesión expirada o cerrada"));
    }

    private String derivarNombre(String prefijo) {
        String limpio = prefijo.replace(".", " ").replace("_", " ");
        return Arrays.stream(limpio.split("\\s+"))
            .filter(s -> !s.isBlank())
            .map(s -> Character.toUpperCase(s.charAt(0)) + s.substring(1))
            .reduce((a, b) -> a + " " + b)
            .orElse("Estudiante Universitario");
    }

    private Map<String, Object> construirRespuestaSesion(Estudiante est, String mensaje) {
        return Map.of(
            "mensaje", mensaje,
            "token", est.getTokenSesion(),
            "usuario", Map.of(
                "id", est.getId(),
                "nombreCompleto", est.getNombreCompleto(),
                "universidad", est.getUniversidad(),
                "correo", est.getCorreoInstitucional(),
                "rol", est.getRol().name()
            )
        );
    }
}