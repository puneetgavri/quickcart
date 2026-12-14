# Break the build on purpose (Day 1 · Section 3)

1. Create a branch:

   ```bash
   git switch -c break-the-build
   ```

2. Open `test/cart.test.js` and add this test at the end of the file. It expects free shipping from $40, but the rule is $50, so it fails:

   ```js
   test('shipping is free from $40', () => {
     assert.equal(calculateShipping(40), 0);
   });
   ```

3. Commit and push the branch, then open a pull request into `main`:

   ```bash
   git commit -am 'Free shipping from $40'
   git push -u origin break-the-build
   ```

4. Watch the checks go red and the merge get blocked.

5. Fix it: change `40` to `50` in the new test (both places), commit and push again. The checks go green.
