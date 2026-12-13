(() => {
window.HeapwiseLessons ||= {};
window.HeapwiseLessons["lesson-06"] = {
 id:"06", title:"Heap data structures", shortTitle:"Connect tree shape to order", time:"55–65 min",
 introduction: `<p>A binary heap is a tree-shaped structure with two independent rules: its shape is a <strong>complete binary tree</strong>, and its parent-child values follow a <strong>heap-order property</strong>. These rules give the structure a predictable height and a quick way to locate a candidate extreme at its root. The rest of the values are only partially ordered.</p><p>Module 05 showed why applications need priority queues. A heap is one way to implement that behavior. This chapter focuses on the shape, order, and compact array representation that later make heap operations efficient.</p>`,
 objectives:["Define complete binary tree and heap order separately.","Distinguish min heaps, max heaps, and ordinary binary trees.","Explain why completeness allows compact level-order array storage.","Calculate parent and child indices with zero-based and one-based formulas.","Check a candidate array for heap order and explain why a heap is not fully sorted."],
 sections:[
 {id:"heap-purpose",title:"1. What makes a binary heap?",html:`<p>A <strong>binary heap</strong> is a binary tree whose positions satisfy both:</p><ol><li><strong>Structural property:</strong> it is complete. Every level except possibly the last is full; nodes on the last level fill positions from left to right.</li><li><strong>Ordering property:</strong> each parent is ordered against its children. A max heap has parent value greater than or equal to each child. A min heap has parent value less than or equal to each child.</li></ol><p>The <strong>root</strong> is the top node, so it contains a maximum in a max heap or a minimum in a min heap. It does not follow that the second largest value is the root’s left child, or that all values are sorted left to right.</p><figure class="lesson-figure"><figcaption>Both trees are complete; the comparison direction determines max versus min heap.</figcaption><svg class="heap-pair-diagram" viewBox="0 0 680 265" role="img" aria-label="The left tree is a valid max heap with root 90. The right tree is a valid min heap with root 10. Both are complete."><text x="155" y="24" class="heap-label">MAX HEAP</text><text x="490" y="24" class="heap-label">MIN HEAP</text><g class="heap-tree"><path d="M155 56 95 113M155 56l60 57M95 132l-35 57M95 132l35 57M215 132l-35 57M215 132l35 57"/><circle cx="155" cy="51" r="22"/><text x="155" y="51">90</text><circle cx="95" cy="121" r="19"/><text x="95" y="121">70</text><circle cx="215" cy="121" r="19"/><text x="215" y="121">80</text><circle cx="60" cy="197" r="17"/><text x="60" y="197">35</text><circle cx="130" cy="197" r="17"/><text x="130" y="197">50</text><circle cx="180" cy="197" r="17"/><text x="180" y="197">65</text><circle cx="250" cy="197" r="17"/><text x="250" y="197">72</text></g><g class="heap-tree min-heap-tree"><path d="M490 56 430 113M490 56l60 57M430 132l-35 57M430 132l35 57M550 132l-35 57M550 132l35 57"/><circle cx="490" cy="51" r="22"/><text x="490" y="51">10</text><circle cx="430" cy="121" r="19"/><text x="430" y="121">20</text><circle cx="550" cy="121" r="19"/><text x="550" y="121">15</text><circle cx="395" cy="197" r="17"/><text x="395" y="197">40</text><circle cx="465" cy="197" r="17"/><text x="465" y="197">30</text><circle cx="515" cy="197" r="17"/><text x="515" y="197">25</text><circle cx="585" cy="197" r="17"/><text x="585" y="197">18</text></g><text x="340" y="245" class="heap-caption">Heap order compares parent with children, not siblings or distant nodes.</text></svg></figure><p>The max-tree example is valid: 90 ≥ 70 and 80; 70 ≥ 35 and 50; 80 ≥ 65 and 72. It is not sorted: for instance, 35 and 50 do not appear in global order. It is enough that every parent-child edge obeys the local rule. A <strong>leaf</strong> has no children; an <strong>internal node</strong> has at least one. The heap height is the number of edges on the longest root-to-leaf path.</p><aside class="concept-note"><strong>Two tests, not one:</strong> a tree can have heap order but the wrong shape, or be complete but violate heap order. Both properties must hold.</aside>`},
 {id:"complete-shape",title:"2. Complete shape controls height and storage",html:`<p>Completeness is defined by positions, not values. If a level has a gap and a later position contains a node, the tree is not complete. The final level may be partly empty only on the right. This rule prevents long, sparse branches and keeps a heap with n nodes at height Θ(log n).</p><p>At level 0 there can be at most 1 node; level 1 at most 2; level 2 at most 4; in general level d has at most 2<sup>d</sup>. A full tree through height h has <code>1 + 2 + … + 2^h = 2^(h+1) − 1</code> nodes. A complete tree packs n nodes into those levels left to right; its height is floor(log₂ n) for n ≥ 1.</p><figure class="lesson-figure"><figcaption>Left is complete: the last level fills left first. Right is not complete: index positions have a gap before a node.</figcaption><div class="shape-pair"><div class="shape-example"><strong>COMPLETE</strong><svg viewBox="0 0 210 145" role="img" aria-label="Complete tree with root and children, and two leftmost nodes at the final level"><path d="M105 32 60 76M105 32l45 44M60 91l-24 34M60 91l24 34"/><circle cx="105" cy="28" r="14"/><circle cx="60" cy="82" r="14"/><circle cx="150" cy="82" r="14"/><circle cx="36" cy="131" r="12"/><circle cx="84" cy="131" r="12"/></svg><small>Bottom level fills from the left.</small></div><div class="shape-example shape-invalid"><strong>NOT COMPLETE</strong><svg viewBox="0 0 210 145" role="img" aria-label="Invalid incomplete shape with a missing left child and a present right child"><path d="M105 32 150 76M150 91l24 34"/><circle cx="105" cy="28" r="14"/><circle cx="150" cy="82" r="14"/><circle cx="174" cy="131" r="12"/><path class="missing-slot" d="M47 81h27"/></svg><small>A later position cannot skip an earlier one.</small></div></div></figure><p>Completeness permits a compact level-order array: visit the root, then each level from left to right. No pointers are needed for parent/child navigation. In a sparse arbitrary tree, this same positional array might contain many empty gaps, so linked nodes can be a better fit.</p>`},
 {id:"heap-order",title:"3. Min heap, max heap, and valid versus invalid",html:`<p>In a <strong>max heap</strong>, every parent is ≥ its children; the root is a maximum. In a <strong>min heap</strong>, every parent is ≤ its children; the root is a minimum. Duplicates are allowed: equality at a parent-child edge satisfies either rule.</p><figure class="lesson-figure"><figcaption>Each small tree is complete. Check the parent-child inequalities to decide whether it is a heap.</figcaption><div class="heap-validity"><div class="valid"><span>VALID MAX</span><strong>[50, 30, 40, 10, 20]</strong><small>50 ≥ 30, 40; 30 ≥ 10, 20</small></div><div class="valid"><span>VALID MIN</span><strong>[4, 8, 6, 12, 9]</strong><small>4 ≤ 8, 6; 8 ≤ 12, 9</small></div><div class="invalid"><span>NOT MAX</span><strong>[50, 30, 60]</strong><small>60 is a child greater than its parent 50</small></div><div class="invalid"><span>NOT MIN</span><strong>[4, 8, 2]</strong><small>2 is a child smaller than its parent 4</small></div></div></figure><p>Only local parent-child pairs are constrained. For example, a max heap does not say whether the left subtree’s values are all greater than those in the right subtree. This is the key difference from a <strong>binary search tree (BST)</strong>: a BST puts all keys in the left subtree below a node and all keys in the right subtree above it (subject to its duplicate rule), allowing ordered search. A heap only guarantees an extreme at the root and is designed around that access.</p><div class="comparison-table-wrap"><table class="lesson-table"><thead><tr><th>Structure</th><th>Shape rule</th><th>Ordering rule</th><th>Root gives</th></tr></thead><tbody><tr><td>Ordinary binary tree</td><td>At most two children per node</td><td>None required</td><td>No value guarantee</td></tr><tr><td>Max heap</td><td>Complete</td><td>Parent ≥ children</td><td>Maximum value</td></tr><tr><td>Min heap</td><td>Complete</td><td>Parent ≤ children</td><td>Minimum value</td></tr><tr><td>Binary search tree</td><td>Binary; balance not automatic</td><td>Left keys < node < right keys (example rule)</td><td>Not necessarily global min/max without descent</td></tr></tbody></table></div><p>A heap is not the same as “heap memory” managed by <code>malloc</code> in C. Here, <em>heap</em> means the ordered complete-tree data structure.</p>`},
 {id:"array-representation",title:"4. Array indices mirror tree positions",html:`<p>Place complete-tree nodes in <strong>level order</strong>. With zero-based indexing, the root is at 0. For node i, its parent is floor((i − 1)/2), left child is 2i + 1, and right child is 2i + 2. Integer division discards the fractional part: for example, parent(5) = floor(4/2) = 2. The root has no parent, so do not apply the parent formula when i = 0.</p><p>With one-based indexing, index 0 is unused and root is 1. The parent is floor(i/2), left is 2i, and right is 2i + 1. Again, integer division is assumed. State your convention: mixing the formulas is a classic off-by-one error.</p><figure class="lesson-figure"><figcaption>The same complete max heap represented as a tree and a contiguous level-order array.</figcaption><div class="heap-array-figure"><svg class="heap-one-tree" viewBox="0 0 530 190" role="img" aria-label="Tree with values 90 at root, children 70 and 80, and leaves 35, 50, 65, 72"><path d="M265 40 160 93M265 40l105 53M160 113l-52 46M160 113l52 46M370 113l-52 46M370 113l52 46"/><g><circle cx="265" cy="35" r="19"/><text x="265" y="35">90</text><circle cx="160" cy="104" r="17"/><text x="160" y="104">70</text><circle cx="370" cy="104" r="17"/><text x="370" y="104">80</text><circle cx="108" cy="164" r="15"/><text x="108" y="164">35</text><circle cx="212" cy="164" r="15"/><text x="212" y="164">50</text><circle cx="318" cy="164" r="15"/><text x="318" y="164">65</text><circle cx="422" cy="164" r="15"/><text x="422" y="164">72</text></g></svg><div class="heap-array-cells"><span><small>0</small><b>90</b></span><span><small>1</small><b>70</b></span><span><small>2</small><b>80</b></span><span><small>3</small><b>35</b></span><span><small>4</small><b>50</b></span><span><small>5</small><b>65</b></span><span><small>6</small><b>72</b></span></div></div><p class="figure-caption">Index 1 has children 3 and 4. Index 2 has children 5 and 6.</p></figure><p>In the array shown, parent(6) = floor((6−1)/2) = 2, and the children of index 1 are 3 and 4. A child exists only when its calculated index is below the current heap size. Because a complete tree has no internal holes in level order, the array stores exactly n values in n occupied positions. This is why heaps use arrays so naturally.</p><div class="comparison-table-wrap"><table class="lesson-table"><thead><tr><th>Convention</th><th>Parent of i</th><th>Left child</th><th>Right child</th><th>Root</th></tr></thead><tbody><tr><td>Zero-based</td><td>floor((i−1)/2), i&gt;0</td><td>2i+1</td><td>2i+2</td><td>0</td></tr><tr><td>One-based</td><td>floor(i/2), i&gt;1</td><td>2i</td><td>2i+1</td><td>1</td></tr></tbody></table></div><p>An arbitrary binary tree may not be complete. A linked representation stores each node’s value and left/right pointers; a missing child is <code>NULL</code>. It supports irregular shapes without empty array gaps but uses pointer fields and allocation for each node. Heap arrays trade those pointers for index arithmetic.</p>`},
 {id:"c-examples",title:"5. C11: calculate indices and check heap order",html:`<p>The first program prints a complete tree level by level from its zero-based array, calculates the children of index 1, and shows the equivalent one-based formulas. The second validates max-heap and min-heap order by checking each non-root item against its parent. The validator assumes the array represents a complete tree; heap order alone cannot check shape if input is not level-order compact.</p>`},
 {id: "module-06-practice", kind: "practice", title:"6. Practice and knowledge check",html:`<p>Use the parent-child comparisons directly. Do not sort the values mentally or compare siblings: heap order only constrains edges from a parent to its children.</p>`},
 ],
 code:[
 {
  title: "Array indices and tree-like display",
  purpose: "A compact level-order array can be printed by level. For a complete tree, index arithmetic finds parent and child positions without storing pointers.",
  input: "Built-in array: 90, 70, 80, 35, 50, 65, 72",
  output: "level 0: 90\nlevel 1: 70 80\nlevel 2: 35 50 65 72\nzero-based children of 1: 3, 4\none-based children of 2: 4, 5",
  complexity: "Displaying the n values takes Θ(n) time; index formulas take Θ(1) each; auxiliary space Θ(1).",
  code: `#include <stdio.h>

int main(void) {
    const int heap[] = {90, 70, 80, 35, 50, 65, 72};
    const int size = (int)(sizeof heap / sizeof heap[0]);
    int levelStart = 0;
    int levelWidth = 1;
    int level = 0;

    while (levelStart < size) {
        int end = levelStart + levelWidth;
        if (end > size) {
            end = size;
        }

        printf("level %d:", level);
        for (int i = levelStart; i < end; ++i) {
            printf(" %d", heap[i]);
        }

        putchar('\\n');
        levelStart = end;
        levelWidth *= 2;
        ++level;
    }

    const int index = 1;
    const int left = 2 * index + 1;
    const int right = 2 * index + 2;
    printf("zero-based children of %d: %d, %d\\n", index, left, right);

    const int oneBasedIndex = index + 1;
    printf(
        "one-based children of %d: %d, %d\\n",
        oneBasedIndex,
        2 * oneBasedIndex,
        2 * oneBasedIndex + 1
    );
    return 0;
}`
 },
 {
  title: "Check max-heap and min-heap order",
  purpose: "Each non-root node has exactly one parent in a complete-tree array. A violating parent-child pair is enough to reject the requested heap order.",
  input: "A={90,70,80,35,50,65,72}; B={4,8,2}",
  output: "A is max heap: yes\nA is min heap: no\nB is max heap: no\nB is min heap: no",
  complexity: "Each check takes Θ(n) time and Θ(1) auxiliary space.",
  code: `#include <stdbool.h>
#include <stdio.h>

bool hasHeapOrder(const int values[], int size, bool isMaxHeap) {
    for (int child = 1; child < size; ++child) {
        int parent = (child - 1) / 2;
        if (isMaxHeap && values[parent] < values[child]) {
            return false;
        }
        if (!isMaxHeap && values[parent] > values[child]) {
            return false;
        }
    }
    return true;
}

int main(void) {
    const int maxCandidate[] = {90, 70, 80, 35, 50, 65, 72};
    const int invalidCandidate[] = {4, 8, 2};
    const int maxSize = (int)(sizeof maxCandidate / sizeof maxCandidate[0]);
    const int invalidSize =
        (int)(sizeof invalidCandidate / sizeof invalidCandidate[0]);

    printf(
        "A is max heap: %s\\n",
        hasHeapOrder(maxCandidate, maxSize, true) ? "yes" : "no"
    );
    printf(
        "A is min heap: %s\\n",
        hasHeapOrder(maxCandidate, maxSize, false) ? "yes" : "no"
    );
    printf(
        "B is max heap: %s\\n",
        hasHeapOrder(invalidCandidate, invalidSize, true) ? "yes" : "no"
    );
    printf(
        "B is min heap: %s\\n",
        hasHeapOrder(invalidCandidate, invalidSize, false) ? "yes" : "no"
    );
    return 0;
}`
 }
 ],
 mistakes:["Checking only the root. Every parent-child edge must obey heap order.","Assuming heap order implies a sorted array or a BST-like left/right subtree rule.","Confusing a full tree (nodes have 0 or 2 children) with a complete tree (levels fill left to right).","Applying zero-based formulas to one-based indices, or evaluating a root parent formula as if it existed.","Calling the data structure a heap because C malloc uses heap memory; these are different meanings."],
 exercises:[
 {id:"e06-1",level:"Beginner",prompt:"For zero-based heap array [42, 30, 35, 12, 18, 9], identify the parent and children of index 1.",solution:"Index 1 contains 30. Its parent is index 0 (42); its children are indices 3 and 4 (12 and 18)."},
 {id:"e06-2",level:"Beginner",prompt:"Is [7, 11, 9] a max heap? Is it a min heap?",solution:"It is not a max heap because child 11 exceeds parent 7. It is not a min heap because child 9 is below parent 7."},
 {id:"e06-3",level:"Intermediate",prompt:"Does [20, 14, 18, 8, 10, 12] satisfy max-heap order? Explain using its parent-child edges.",solution:"Yes: 20≥14,18; 14≥8,10; 18≥12. It is also complete because the final level fills from left to right."},
 {id:"e06-4",level:"Intermediate",prompt:"In a one-based heap, give the children of index 4 and state which index stores its parent.",solution:"Children are 8 and 9; parent is floor(4/2)=2."},
 {id:"e06-5",level:"Advanced",prompt:"Why can a complete tree use a compact array while a sparse arbitrary tree may waste many slots?",solution:"Level-order positions of a complete tree have no holes before the last occupied position. A sparse tree may have a deep right node while many earlier positions are missing, requiring empty placeholders."}
 ],
 quiz:[
 {id:"q06-1",type:"CONCEPT",prompt:"Which two independent properties define a binary heap?",options:["Complete-tree shape and parent-child heap order","BST order and equal leaf depths","Every node has two children and values are sorted","Array storage and unique keys"],answer:"Complete-tree shape and parent-child heap order",explanation:"A binary heap must satisfy both completeness and the min- or max-order relation on each edge."},
 {id:"q06-2",type:"TRUE OR FALSE",prompt:"In a max heap, every node in the left subtree must be larger than every node in the right subtree.",options:["True","False"],answer:"False",explanation:"Heap order compares each parent with its own children. It does not impose global ordering between subtrees."},
 {id:"q06-3",type:"TRACE IT",prompt:"Zero-based array index 5: what is its parent index?",options:["1","2","3","4"],answer:"2",explanation:"floor((5−1)/2) = floor(4/2) = 2."},
 {id:"q06-4",type:"COMPLEXITY",prompt:"What is the height growth of a complete binary heap with n nodes?",options:["Θ(1)","Θ(log n)","Θ(n)","Θ(n²)"],answer:"Θ(log n)",explanation:"Each additional level can roughly double the number of positions, so height grows logarithmically."}
 ],
 references:[
 {title:"Heap Data Structure",source:"Programiz",url:"https://www.programiz.com/dsa/heap-data-structure",topic:"Complete-tree and heap-order properties, max and min heaps."},
 {title:"Heaps and Priority Queues",source:"OpenDSA · CSci 2101",url:"https://opendsa-server.cs.vt.edu/ODSA/Books/CSCI2101/html/Heaps.html",topic:"Binary heap structure and relationship to priority queues."},
 {title:"Binary Heap (Priority Queue)",source:"VisuAlgo",url:"https://visualgo.net/en/heap",topic:"Completeness, heap order, level-order arrays, and index formulas."},
 {title:"Lecture 8: Binary Heaps",source:"MIT OpenCourseWare · 6.006",url:"https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/lecture-8-binary-heaps/",topic:"Heap as a priority queue implementation and its structural properties."},
 {title:"Binary Tree",source:"Programiz",url:"https://www.programiz.com/dsa/binary-tree",topic:"Binary-tree terminology and linked-node representation."}
 ]
};
})();
