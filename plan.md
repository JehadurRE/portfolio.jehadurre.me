1. **Optimize array filtering in `Blog.tsx`**
   - Combine the sequential `.filter()` iterations into a single O(N) pass.
   - This prevents traversing the array up to 3 times, improving performance.
   - It also fixes a subtle React state mutation bug where `posts` could be directly sorted if no filters were active.
2. **Review Code**
   - Make sure no functionality is broken.
3. **Complete pre-commit steps to ensure proper testing, verification, review, and reflection are done.**
4. **Submit PR**
   - Create a PR with title "⚡ Bolt: [performance improvement]"
