package org.yzuv.storyboord;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Integration tests for the security rules in {@link SecurityConfig}.
 *
 * HealthControllerIT already proves: public endpoint = 200, unknown GET = 401.
 * These tests add the cases that were still missing:
 *  - write methods (POST/DELETE) are also blocked without login
 *  - a logged-in user DOES get past the security layer
 *  - the 401 response does not leak any information
 *  - the default security headers are really sent
 */
@Tag("integration")
@SpringBootTest
@AutoConfigureMockMvc
class SecurityConfigIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("POST without login is blocked (deny by default is not only for GET)")
    void postWithoutLoginIsUnauthorized() throws Exception {
        mockMvc.perform(post("/api/storyboards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"test\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("DELETE without login is blocked")
    void deleteWithoutLoginIsUnauthorized() throws Exception {
        mockMvc.perform(delete("/api/storyboards/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("A logged-in user passes the security layer (404, not 401)")
    @WithMockUser(username = "yusuf")
    void authenticatedUserPassesSecurityLayer() throws Exception {
        // The endpoint does not exist yet. 404 proves that security let the
        // request through and Spring MVC handled it. Without login it would be 401.
        mockMvc.perform(get("/api/anything-else"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("The 401 response has an empty body (no stack trace or details)")
    void unauthorizedResponseLeaksNothing() throws Exception {
        mockMvc.perform(get("/api/anything-else"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().string(""));
    }

    @Test
    @DisplayName("Default security headers are present on responses")
    void securityHeadersArePresent() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Cache-Control", containsString("no-store")));
    }
}