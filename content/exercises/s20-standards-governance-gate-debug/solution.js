// A quality gate for merging a pull request (a PR is a proposed change).
// pr looks like { author: 'ana', testsPassed: true, lintClean: true, approvals: ['bo'], secretsFound: 0 }
export function canMerge(pr) {
  const reviewers = pr.approvals.filter((name) => name !== pr.author).length;
  return pr.testsPassed && pr.lintClean && reviewers >= 1 && pr.secretsFound === 0;
}
