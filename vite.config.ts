import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { draftReview } from './dev/draft-review';

export default defineConfig({ base: './', plugins: [react(), draftReview()] });
