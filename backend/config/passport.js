const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ oauthProvider: "github", oauthId: profile.id });
        if (user) return done(null, user);
        const email = profile.emails?.[0]?.value || `${profile.username}@github.com`;
        user = await User.create({
          username: profile.username || `github_${profile.id}`,
          email,
          oauthProvider: "github",
          oauthId: profile.id,
          password: null,
        });
        done(null, user);
      } catch (error) {
        done(error, null);
      }
    }
  )
);

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ oauthProvider: "google", oauthId: profile.id });
        if (user) return done(null, user);
        const email = profile.emails?.[0]?.value;
        user = await User.create({
          username: profile.displayName.replace(/\s+/g, "_") || `google_${profile.id}`,
          email,
          oauthProvider: "google",
          oauthId: profile.id,
          password: null,
        });
        done(null, user);
      } catch (error) {
        done(error, null);
      }
    }
  )
);

module.exports = passport;
