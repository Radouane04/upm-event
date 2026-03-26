<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-brand">
        <div class="brand-logo">
          <img src="/src/assets/image.png" alt="UPM Logo" />
          <span>UPM Events</span>
        </div>
        <p>Plateforme officielle des clubs étudiants de l'Université Internationale de Marrakech.</p>
      </div>

      <div class="footer-links">
        <div class="footer-section">
          <h4>Navigation</h4>
          <ul>
            <li><router-link to="/">Événements</router-link></li>
            <li><router-link to="/polls">Sondages</router-link></li>
            <li><router-link to="/login">Connexion</router-link></li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h4>Support</h4>
          <ul>
            <li><a href="#">Aide & FAQ</a></li>
            <li><a href="#">Contact Support</a></li>
            <li><a href="#">Mentions Légales</a></li>
          </ul>
        </div>
      </div>
    </div>
    
    <div class="footer-bottom">
      <div class="bottom-container">
        <p>&copy; 2026 UPM Events. Développé pour la vie étudiante de Marrakech.</p>
        <div class="socials">
          <a href="#">Instagram</a>
          <a href="#">LinkedIn</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background-color: var(--bg-card);
  border-top: 1px solid var(--border);
  padding-top: 64px;
  margin-top: 64px;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px 48px;
  display: flex;
  justify-content: space-between;
  gap: 48px;
  flex-wrap: wrap;
}

.footer-brand {
  max-width: 320px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.brand-logo img {
  height: 32px;
  width: auto;
  object-fit: contain;
}

.brand-logo span {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.01em;
}

.footer-brand p {
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.6;
}

.footer-links {
  display: flex;
  gap: 64px;
}

.footer-section h4 {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-main);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 20px;
}

.footer-section ul {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-section a {
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.footer-section a:hover {
  color: var(--primary);
  transform: translateX(4px);
}

.footer-bottom {
  border-top: 1px solid var(--border);
  padding: 24px 0;
  background-color: var(--bg-main);
}

.bottom-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
}

.socials {
  display: flex;
  gap: 20px;
}

.socials a {
  color: var(--text-muted);
  transition: color 0.2s ease;
}

.socials a:hover {
  color: var(--primary);
}

@media (max-width: 768px) {
  .footer {
    padding-top: 48px;
    padding-bottom: 80px; /* Space for mobile nav */
  }
  .footer-links {
    gap: 32px;
    width: 100%;
  }
  .footer-section {
    flex: 1;
  }
  .bottom-container {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}
</style>
