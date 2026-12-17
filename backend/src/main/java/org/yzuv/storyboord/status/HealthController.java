package org.yzuv.storyboord.status;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    private final StatusService statusService;
    private final String version;

    public HealthController(StatusService statusService,
                            @Value("${app.version}") String version) {
        this.statusService = statusService;
        this.version = version;
    }

    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of(
                "status", statusService.statusFor(true),
                "version", version);
    }
}