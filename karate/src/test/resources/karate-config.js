function fn() {
  karate.configure('connectTimeout', 5000);
  karate.configure('readTimeout', 5000);
  return {
    baseUrl: java.lang.System.getenv('WORKSHOP_BASE_URL') || 'http://127.0.0.1:3001'
  };
}
