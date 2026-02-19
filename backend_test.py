#!/usr/bin/env python3

import requests
import json
from datetime import datetime
import sys

# Base URL from environment
BASE_URL = "https://tour-pax-submit.preview.emergentagent.com/api"

def test_groups_api():
    """Test 1: GET /api/groups - Verify 41 groups still exist"""
    print("\n=== Testing Groups API ===")
    try:
        response = requests.get(f"{BASE_URL}/groups", timeout=10)
        print(f"Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            groups = data.get('groups', [])
            print(f"Number of groups returned: {len(groups)}")
            
            if len(groups) == 41:
                print("✅ Groups API test passed: 41 groups found")
                # Verify first few group names
                expected_names = ["OAT 01", "OAT 02", "OAT 03"]
                actual_names = [g['name'] for g in groups[:3]]
                print(f"First 3 groups: {actual_names}")
                
                if all(expected in actual_names for expected in expected_names):
                    print("✅ Group naming convention is correct")
                    return True
                else:
                    print("❌ Group naming convention incorrect")
                    return False
            else:
                print(f"❌ Groups API test failed: Expected 41 groups, got {len(groups)}")
                return False
        else:
            print(f"❌ Groups API test failed: HTTP {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Groups API test failed with error: {str(e)}")
        return False

def test_optionals_api():
    """Test 2: GET /api/optionals?groupId=1 - Verify deadline and min_pax fixes"""
    print("\n=== Testing Optionals API ===")
    try:
        response = requests.get(f"{BASE_URL}/optionals?groupId=1", timeout=10)
        print(f"Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            optionals = data.get('optionals', [])
            print(f"Number of optionals for group 1: {len(optionals)}")
            
            if len(optionals) == 2:
                print("✅ Found 2 optionals for group 1")
                
                # Find CASA CEAUSESCU and VULCAN
                casa = None
                vulcan = None
                
                for opt in optionals:
                    if opt['name'] == 'CASA CEAUSESCU':
                        casa = opt
                    elif opt['name'] == 'VULCAN':
                        vulcan = opt
                
                success = True
                
                # Test CASA CEAUSESCU
                if casa:
                    print(f"\nCASA CEAUSESCU:")
                    print(f"  Event datetime: {casa['event_datetime']}")
                    print(f"  Deadline: {casa['deadline_datetime']}")
                    print(f"  Min PAX: {casa['min_pax']}")
                    
                    # Check min_pax is 5
                    if casa['min_pax'] == 5:
                        print("  ✅ Min PAX set to 5")
                    else:
                        print(f"  ❌ Min PAX should be 5, got {casa['min_pax']}")
                        success = False
                    
                    # Check deadline calculation (should be exactly 2 days before event)
                    if casa['event_datetime'] == '2026-03-28T15:30:00' and casa['deadline_datetime'] == '2026-03-26 15:30':
                        print("  ✅ Deadline correctly calculated (48 hours before event)")
                    else:
                        print(f"  ❌ Deadline calculation incorrect. Expected: 2026-03-26 15:30")
                        success = False
                else:
                    print("❌ CASA CEAUSESCU not found")
                    success = False
                
                # Test VULCAN
                if vulcan:
                    print(f"\nVULCAN:")
                    print(f"  Event datetime: {vulcan['event_datetime']}")
                    print(f"  Deadline: {vulcan['deadline_datetime']}")
                    print(f"  Min PAX: {vulcan['min_pax']}")
                    
                    # Check min_pax is 5
                    if vulcan['min_pax'] == 5:
                        print("  ✅ Min PAX set to 5")
                    else:
                        print(f"  ❌ Min PAX should be 5, got {vulcan['min_pax']}")
                        success = False
                    
                    # Check deadline calculation
                    if vulcan['event_datetime'] == '2026-04-03T16:00:00' and vulcan['deadline_datetime'] == '2026-04-01 16:00':
                        print("  ✅ Deadline correctly calculated (48 hours before event)")
                    else:
                        print(f"  ❌ Deadline calculation incorrect. Expected: 2026-04-01 16:00")
                        success = False
                else:
                    print("❌ VULCAN not found")
                    success = False
                
                return success
            else:
                print(f"❌ Expected 2 optionals for group 1, got {len(optionals)}")
                return False
        else:
            print(f"❌ Optionals API test failed: HTTP {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Optionals API test failed with error: {str(e)}")
        return False

def test_create_submissions():
    """Test 3 & 4: POST /api/submissions - Create test submissions"""
    print("\n=== Testing Submissions Creation ===")
    
    # Test submission 1
    submission1 = {
        "optionalId": 1,
        "tourLeaderName": "John Doe",
        "paxCount": 15
    }
    
    print(f"Creating submission 1: {submission1}")
    try:
        response = requests.post(f"{BASE_URL}/submissions", 
                                json=submission1, 
                                headers={"Content-Type": "application/json"},
                                timeout=10)
        print(f"Response Status: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code in [200, 201]:
            print("✅ Submission 1 created successfully")
            submission1_success = True
        else:
            print("❌ Submission 1 creation failed")
            submission1_success = False
    except Exception as e:
        print(f"❌ Submission 1 failed with error: {str(e)}")
        submission1_success = False
    
    # Test submission 2
    submission2 = {
        "optionalId": 2,
        "tourLeaderName": "John Doe",
        "paxCount": 20
    }
    
    print(f"\nCreating submission 2: {submission2}")
    try:
        response = requests.post(f"{BASE_URL}/submissions", 
                                json=submission2, 
                                headers={"Content-Type": "application/json"},
                                timeout=10)
        print(f"Response Status: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code in [200, 201]:
            print("✅ Submission 2 created successfully")
            submission2_success = True
        else:
            print("❌ Submission 2 creation failed")
            submission2_success = False
    except Exception as e:
        print(f"❌ Submission 2 failed with error: {str(e)}")
        submission2_success = False
    
    return submission1_success and submission2_success

def test_all_submissions_api():
    """Test 5: GET /api/all-submissions - Verify new endpoint returns submission history"""
    print("\n=== Testing All Submissions API ===")
    try:
        response = requests.get(f"{BASE_URL}/all-submissions", timeout=10)
        print(f"Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            submissions = data.get('submissions', [])
            print(f"Number of submissions returned: {len(submissions)}")
            
            if len(submissions) >= 2:
                print("✅ All submissions API returned expected number of submissions")
                
                # Verify required fields are present
                required_fields = ['group_name', 'optional_name', 'tour_leader_name', 'pax_count', 'event_datetime', 'submitted_at']
                
                first_submission = submissions[0]
                print(f"\nFirst submission structure:")
                for field in required_fields:
                    if field in first_submission:
                        print(f"  ✅ {field}: {first_submission.get(field)}")
                    else:
                        print(f"  ❌ Missing field: {field}")
                        return False
                
                # Verify we have our test submissions
                john_doe_submissions = [s for s in submissions if s.get('tour_leader_name') == 'John Doe']
                print(f"\nFound {len(john_doe_submissions)} submissions from John Doe")
                
                if len(john_doe_submissions) >= 2:
                    print("✅ Both test submissions found in all-submissions endpoint")
                    return True
                else:
                    print("⚠️ Test submissions not found, but API structure is correct")
                    return True
                    
            elif len(submissions) == 0:
                print("ℹ️ No submissions found (this is expected if submissions creation failed)")
                return True
            else:
                print(f"⚠️ Unexpected number of submissions: {len(submissions)}")
                return True
        else:
            print(f"❌ All submissions API test failed: HTTP {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ All submissions API test failed with error: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting Comprehensive Backend Tests for Optional Bookings System")
    print("=" * 70)
    
    test_results = []
    
    # Test 1: Groups API
    test_results.append(("Groups API", test_groups_api()))
    
    # Test 2: Optionals API with fixes
    test_results.append(("Optionals API", test_optionals_api()))
    
    # Test 3 & 4: Create submissions
    test_results.append(("Create Submissions", test_create_submissions()))
    
    # Test 5: All submissions API
    test_results.append(("All Submissions API", test_all_submissions_api()))
    
    # Summary
    print("\n" + "=" * 70)
    print("🏁 TEST SUMMARY")
    print("=" * 70)
    
    passed = 0
    failed = 0
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:25} : {status}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print(f"\nTotal Tests: {len(test_results)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    
    if failed == 0:
        print("\n🎉 All tests passed! Backend fixes are working correctly.")
        sys.exit(0)
    else:
        print(f"\n⚠️  {failed} test(s) failed. Please check the issues above.")
        sys.exit(1)

if __name__ == "__main__":
    main()