package workshop;

import com.intuit.karate.junit5.Karate;

class WorkshopTest {
    @Karate.Test
    Karate workshopApi() {
        return Karate.run("classpath:workshop").tags("~@ignore");
    }
}
