<template>
  <div class="home-page">
    <!-- Hero section -->
    <section class="hero-section">
      <div class="container">
        <div class="row align-items-center min-vh-50">
          <div class="col-lg-7">
            <span class="badge hero-badge mb-3">CV Management</span>

            <h1 class="hero-title">
              Découvrez les parcours professionnels
              <span>de notre communauté.</span>
            </h1>

            <p class="hero-description">
              Consultez les CV, explorez les expériences professionnelles et découvrez les
              compétences de notre communauté.
            </p>

            <div class="d-flex flex-wrap gap-3 mt-4">
              <RouterLink to="/persons" class="btn btn-primary btn-lg">
                Consulter l'annuaire
              </RouterLink>

              <RouterLink to="/login" class="btn btn-outline-primary btn-lg">
                Se connecter
              </RouterLink>
            </div>
          </div>

          <div class="col-lg-5 text-center mt-5 mt-lg-0">
            <div class="hero-card">
              <div class="hero-icon">CV</div>
              <h3>Votre parcours, notre communauté.</h3>
              <p>
                Une plateforme pour valoriser les expériences et les compétences professionnelles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features section -->
    <section class="features-section">
      <div class="container">
        <div class="text-center mb-5">
          <h2>Explorez CV Management</h2>
          <p>Découvrez les principales fonctionnalités de la plateforme.</p>
        </div>

        <div class="row g-4">
          <div class="col-md-4">
            <div class="feature-card">
              <div class="feature-icon">01</div>
              <h4>Annuaire des profils</h4>
              <p>Consultez les profils des membres et découvrez leurs parcours professionnels.</p>
            </div>
          </div>

          <div class="col-md-4">
            <div class="feature-card">
              <div class="feature-icon">02</div>
              <h4>CV détaillés</h4>
              <p>Explorez les expériences, les activités et les réalisations de chaque personne.</p>
            </div>
          </div>

          <div class="col-md-4">
            <div class="feature-card">
              <div class="feature-icon">03</div>
              <h4>Gestion de profil</h4>
              <p>Connectez-vous pour consulter et gérer votre propre CV.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to action -->
    <section class="cta-section">
      <div class="container text-center">
        <h2>Prêt à découvrir les profils ?</h2>
        <p>Explorez dès maintenant l'annuaire de notre communauté.</p>

        <RouterLink to="/persons" class="btn btn-light btn-lg mt-3">
          Découvrir l'annuaire
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-section {
  background-color: var(--color-background);
  padding: 80px 0;
}
.min-vh-50 {
  min-height: 400px;
}
.hero-badge {
  background-color: #dbeafe;
  color: var(--color-primary);
  padding: 10px 16px;
  font-size: 0.9rem;
}
.hero-title {
  color: var(--color-primary);
  font-size: clamp(2.2rem, 5vw, 3.5rem);
  font-weight: 700;
  line-height: 1.2;
}
.hero-title span {
  color: var(--color-secondary);
}
.hero-description {
  color: #64748b;
  font-size: 1.1rem;
  max-width: 600px;
  line-height: 1.7;
}
.hero-card {
  background-color: white;
  padding: 45px 30px;
  border-radius: 20px;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.08);
}
.hero-icon {
  width: 100px;
  height: 100px;
  margin: 0 auto 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-primary);
  color: white;
  border-radius: 20px;
  font-size: 2rem;
  font-weight: bold;
}
.hero-card h3 {
  color: var(--color-primary);
  font-weight: 700;
}
.hero-card p {
  color: #64748b;
  margin-bottom: 0;
}
.features-section {
  padding: 80px 0;
  background-color: white;
}
.features-section h2 {
  color: var(--color-primary);
  font-weight: 700;
}
.features-section > .container > .text-center p {
  color: #64748b;
}
.feature-card {
  height: 100%;
  padding: 30px;
  border: 1px solid #e2e8f0;
  border-radius: 15px;
  transition: transform 0.2s ease;
}
.feature-card:hover {
  transform: translateY(-5px);
}
.feature-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  background-color: #dbeafe;
  color: var(--color-primary);
  border-radius: 12px;
  font-weight: bold;
}
.feature-card h4 {
  color: var(--color-primary);
  font-weight: 600;
}
.feature-card p {
  color: #64748b;
  line-height: 1.6;
}
.cta-section {
  padding: 70px 0;
  background-color: var(--color-primary);
  color: white;
}
.cta-section h2 {
  font-weight: 700;
}
.cta-section p {
  color: #cbd5e1;
}
</style>
