import express from 'express';
const app = express();
app.get('/login', (req, res) => {
  res.redirect(302, req.query.returnTo);
  res.redirect(301, req.body.next);
});
