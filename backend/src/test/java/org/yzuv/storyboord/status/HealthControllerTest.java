package org.yzuv.storyboord.status;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import org.junit.jupiter.api.Test;

/**
 * Unit test: the controller is tested alone, without Spring.
 * StatusService is replaced by a mock, so only the controller logic is tested.
 */
class HealthControllerTest {

    private final StatusService statusService = mock(StatusService.class);
    private final HealthController controller = new HealthController(statusService, "abc123");

    @Test
    void returnsStatusFromServiceAndVersion() {
        when(statusService.statusFor(true)).thenReturn("UP");

        assertEquals(Map.of("status", "UP", "version", "abc123"), controller.health());
    }

    @Test
    void passesDegradedStatusThrough() {
        when(statusService.statusFor(true)).thenReturn("DEGRADED");

        assertEquals("DEGRADED", controller.health().get("status"));
    }

    @Test
    void asksTheServiceForTheStatus() {
        when(statusService.statusFor(true)).thenReturn("UP");

        controller.health();

        verify(statusService).statusFor(true);
    }
}