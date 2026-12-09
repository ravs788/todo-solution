package com.example.todobackend.service;

import com.example.todobackend.repository.TodoRepository;
import com.example.todobackend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class ReminderOptOutTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(PushNotificationScheduler.class)
        .withBean(TodoRepository.class, () -> mock(TodoRepository.class))
        .withBean(UserRepository.class, () -> mock(UserRepository.class))
        .withBean(PushNotificationService.class, () -> mock(PushNotificationService.class));

    @Test
    void preservesEnabledDefault() {
        runner.run(context -> assertThat(context).hasSingleBean(PushNotificationScheduler.class));
    }

    @Test
    void disablesScheduledBeanForStandbyHost() {
        runner.withPropertyValues("app.reminders.enabled=false")
            .run(context -> assertThat(context).doesNotHaveBean(PushNotificationScheduler.class));
    }
}
