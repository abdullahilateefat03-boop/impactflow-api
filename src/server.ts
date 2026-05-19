import app from './app';

const port = process.env.PORT || '4000';

app.listen(Number(port), () => {
  console.log(`ImpactFlow auth service listening on http://localhost:${port}`);
});
