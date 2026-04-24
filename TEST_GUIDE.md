# Manual Testing Guide

## Quick Test Steps

### Test 1: Sample Button - Tree
1. Click the **"tree"** button in the left panel
2. Expected: Textarea populates with tree structure JSON
3. Results panel should show "Awaiting analysis..."
4. Click **Analyze** button
5. Expected: Results appear in ~0.5-1 second showing it's a valid tree

### Test 2: Sample Button - Cycle  
1. Click the **"cycle"** button in the left panel
2. Expected: Textarea populates with cycle JSON
3. Click **Analyze** button
4. Expected: Results show `is_tree: false` with cycles detected in ~0.5-1 second

### Test 3: Sample Button - Complex
1. Click the **"complex"** button in the left panel
2. Expected: Textarea populates with mixed graph data
3. Click **Analyze** button
4. Expected: Results show analysis including duplicates, self-loops, and multi-parent nodes

### Test 4: Stress Test Generate
1. Adjust slider from 5-100 nodes (try 50)
2. Click **Generate** button
3. Expected: 
   - Random graph is generated and loaded into textarea
   - Analysis runs automatically
   - Results appear in ~1-2 seconds
   - Response time shown at bottom of results

### Test 5: Manual JSON Input
1. Clear textarea and paste: `[{"u":"A","v":"B"},{"u":"B","v":"C"}]`
2. Click **Analyze** button
3. Expected: Valid tree result with depth calculation

### Test 6: Error Handling
1. Paste invalid JSON: `[{"u":"A"}]` (missing "v" property)
2. Click **Analyze** button
3. Expected: Red error message appears
4. Try again with valid JSON - error should clear

### Test 7: Copy Button
1. Load any sample (e.g., Tree)
2. Click **Copy** button
3. Expected: Button text changes to "Copied!" for 2 seconds
4. Paste content - should have the JSON from textarea

### Test 8: Tab Switching
1. After analysis completes, verify all 3 tabs work:
   - **Visualization**: Shows interactive graph
   - **JSON**: Shows formatted API response with copy button
   - **Analytics**: Shows statistics and compliance dashboard

### Test 9: Response Time
1. Stress test with 50 nodes
2. Check bottom of results for response time
3. Expected: < 2000ms (under 2 seconds)
4. Try with 100 nodes - should still complete in ~2-3 seconds

### Test 10: Disabled States
1. Leave textarea empty
2. Expected: **Analyze** and **Copy** buttons are disabled (gray)
3. Load any sample
4. Expected: Buttons become enabled (colored)
5. Click **Analyze** while analyzing
6. Expected: Button shows "Analyzing..." and is disabled

## Success Criteria

All of the following must work:
- ✓ All 6 buttons are clickable and functional
- ✓ No "Awaiting analysis..." gets stuck
- ✓ Analysis completes in under 2 seconds for 50 nodes
- ✓ Sample buttons auto-populate correct data
- ✓ Stress test auto-analyzes after generating
- ✓ Error messages display for invalid input
- ✓ All tabs display results correctly
- ✓ Copy button uses clipboard API
- ✓ Loading states are properly managed
- ✓ No React errors in console

## If Something Doesn't Work

1. **Check Browser Console** (F12):
   - Look for red error messages
   - Report any JavaScript errors

2. **API Response Check**:
   - Open Network tab in DevTools
   - Click Analyze button
   - Check POST to `/api/bfhl`
   - Response should be JSON with analysis results

3. **State Check**:
   - Use React DevTools
   - Check InputPanel state: input, isLoading, error
   - Check page component state: result, isLoading, responseTime

4. **Clear Cache**:
   - Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)
   - Clear localStorage if needed
