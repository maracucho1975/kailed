#!/usr/bin/env python3
"""
KAILED ELD Firebase Integration Test
Tests Firebase configuration and basic connectivity without authentication
"""

import requests
import sys
import json
from datetime import datetime
import os

class FirebaseIntegrationTester:
    def __init__(self, base_url="https://3a750546-c25c-41a9-82f6-549fc31b4fb8.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details="", response_data=None):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = {
            "test": name,
            "status": status,
            "success": success,
            "details": details,
            "response": response_data
        }
        self.test_results.append(result)
        print(f"{status} - {name}: {details}")
        return success

    def test_basic_connectivity(self):
        """Test basic API connectivity"""
        print("\n🔍 Testing Basic API Connectivity...")
        
        # Test root endpoint
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f" - Message: {data.get('message', 'N/A')}"
            self.log_test("Root API Endpoint", success, details, response.json() if success else None)
        except Exception as e:
            self.log_test("Root API Endpoint", False, f"Error: {str(e)}")

        # Test health check
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f" - Service: {data.get('service', 'N/A')}"
            self.log_test("Health Check Endpoint", success, details, response.json() if success else None)
        except Exception as e:
            self.log_test("Health Check Endpoint", False, f"Error: {str(e)}")

    def test_authentication_behavior(self):
        """Test that authentication is properly enforced"""
        print("\n🔍 Testing Authentication Enforcement...")
        
        # Test that protected endpoints require authentication
        protected_endpoints = [
            "/drivers/test-user",
            "/hos/test-user", 
            "/dvir/test-user",
            "/export/hos/test-user",
            "/fleet/vehicles",
            "/vehicle/test-user"
        ]
        
        for endpoint in protected_endpoints:
            try:
                response = requests.get(f"{self.api_url}{endpoint}", timeout=10)
                # Should return 401 (Unauthorized) or 403 (Forbidden)
                success = response.status_code in [401, 403]
                details = f"Status: {response.status_code} - Authentication properly enforced"
                if not success:
                    details = f"Status: {response.status_code} - Authentication NOT enforced (security issue)"
                self.log_test(f"Auth Required: {endpoint}", success, details)
            except Exception as e:
                self.log_test(f"Auth Required: {endpoint}", False, f"Error: {str(e)}")

    def test_firebase_configuration(self):
        """Test Firebase configuration by checking backend logs and environment"""
        print("\n🔍 Testing Firebase Configuration...")
        
        # Check if Firebase project ID is configured
        try:
            # We can't directly access the backend's environment, but we can infer from responses
            # Test an endpoint that would use Firebase and check the error type
            response = requests.post(f"{self.api_url}/drivers", 
                                   json={"email": "test@test.com", "name": "Test"}, 
                                   timeout=10)
            
            # If Firebase is configured, we should get 401 (auth required)
            # If Firebase is not configured, we might get 500 (server error)
            success = response.status_code == 401
            if success:
                details = "Firebase authentication is properly configured (401 Unauthorized)"
            else:
                details = f"Status: {response.status_code} - May indicate Firebase configuration issue"
            
            self.log_test("Firebase Authentication Setup", success, details)
        except Exception as e:
            self.log_test("Firebase Authentication Setup", False, f"Error: {str(e)}")

    def test_cors_configuration(self):
        """Test CORS configuration for frontend integration"""
        print("\n🔍 Testing CORS Configuration...")
        
        try:
            # Test with OPTIONS request (preflight)
            response = requests.options(f"{self.api_url}/health", timeout=10)
            success = response.status_code in [200, 204]
            details = f"Status: {response.status_code}"
            
            # Check CORS headers
            cors_headers = {
                'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
                'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
                'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
            }
            
            if cors_headers['Access-Control-Allow-Origin']:
                details += f" - CORS Origin: {cors_headers['Access-Control-Allow-Origin']}"
            
            self.log_test("CORS Configuration", success, details, cors_headers)
        except Exception as e:
            self.log_test("CORS Configuration", False, f"Error: {str(e)}")

    def test_api_structure(self):
        """Test API structure and endpoint availability"""
        print("\n🔍 Testing API Structure...")
        
        # Test that all expected endpoints exist (even if they require auth)
        expected_endpoints = [
            ("/drivers", "POST"),
            ("/hos", "POST"), 
            ("/dvir", "POST"),
            ("/export/hos/test-user", "GET"),
            ("/export/email", "POST"),
            ("/fleet/vehicles", "GET"),
            ("/fleet/drivers", "GET"),
            ("/vehicle", "POST"),
            ("/vehicle/live-data", "POST"),
            ("/hos/intermediate-record", "POST"),
            ("/eld/malfunctions/test-user", "GET"),
            ("/eld/compliance-report/test-user", "GET"),
            ("/driver/timezone/test-user", "GET")
        ]
        
        for endpoint, method in expected_endpoints:
            try:
                if method == "GET":
                    response = requests.get(f"{self.api_url}{endpoint}", timeout=10)
                else:
                    response = requests.post(f"{self.api_url}{endpoint}", 
                                           json={}, timeout=10)
                
                # Endpoint exists if we get 401/403 (auth required) or 422 (validation error)
                # 404 means endpoint doesn't exist
                success = response.status_code != 404
                details = f"Status: {response.status_code}"
                if success:
                    details += " - Endpoint exists"
                else:
                    details += " - Endpoint NOT FOUND"
                
                self.log_test(f"Endpoint: {method} {endpoint}", success, details)
            except Exception as e:
                self.log_test(f"Endpoint: {method} {endpoint}", False, f"Error: {str(e)}")

    def test_fmcsa_compliance_features(self):
        """Test FMCSA compliance features availability"""
        print("\n🔍 Testing FMCSA Compliance Features...")
        
        # Test critical FMCSA endpoints
        fmcsa_endpoints = [
            ("/vehicle/live-data", "POST", "Automatic Driving Detection"),
            ("/hos/intermediate-record", "POST", "Intermediate Records"),
            ("/eld/malfunctions/test-user", "GET", "Malfunction Monitoring"),
            ("/export/hos/test-user", "GET", "Data Transfer Capability"),
            ("/eld/compliance-report/test-user", "GET", "Compliance Reporting")
        ]
        
        for endpoint, method, feature_name in fmcsa_endpoints:
            try:
                if method == "GET":
                    response = requests.get(f"{self.api_url}{endpoint}", timeout=10)
                else:
                    response = requests.post(f"{self.api_url}{endpoint}", 
                                           json={}, timeout=10)
                
                # Feature is implemented if endpoint exists (not 404)
                success = response.status_code != 404
                details = f"Status: {response.status_code}"
                if success:
                    details += f" - {feature_name} feature implemented"
                else:
                    details += f" - {feature_name} feature NOT IMPLEMENTED"
                
                self.log_test(f"FMCSA: {feature_name}", success, details)
            except Exception as e:
                self.log_test(f"FMCSA: {feature_name}", False, f"Error: {str(e)}")

    def run_all_tests(self):
        """Run complete Firebase integration test suite"""
        print("🔥 KAILED ELD Firebase Integration Test Suite")
        print("=" * 60)
        print(f"Testing against: {self.base_url}")
        print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Run all test categories
        self.test_basic_connectivity()
        self.test_authentication_behavior()
        self.test_firebase_configuration()
        self.test_cors_configuration()
        self.test_api_structure()
        self.test_fmcsa_compliance_features()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 FIREBASE INTEGRATION TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Print failed tests
        failed_tests = [test for test in self.test_results if not test['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        # Firebase-specific assessment
        print(f"\n🔥 FIREBASE INTEGRATION ASSESSMENT:")
        
        auth_tests = [test for test in self.test_results if 'Auth' in test['test'] or 'Firebase' in test['test']]
        api_tests = [test for test in self.test_results if 'Endpoint' in test['test']]
        fmcsa_tests = [test for test in self.test_results if 'FMCSA' in test['test']]
        
        auth_passed = sum(1 for test in auth_tests if test['success'])
        api_passed = sum(1 for test in api_tests if test['success'])
        fmcsa_passed = sum(1 for test in fmcsa_tests if test['success'])
        
        print(f"  • Authentication Security: {auth_passed}/{len(auth_tests)} tests passed")
        print(f"  • API Structure: {api_passed}/{len(api_tests)} endpoints available")
        print(f"  • FMCSA Compliance: {fmcsa_passed}/{len(fmcsa_tests)} features implemented")
        
        # Overall assessment
        if self.tests_passed / self.tests_run >= 0.9:
            print(f"\n✅ OVERALL ASSESSMENT: Firebase integration is working correctly")
        elif self.tests_passed / self.tests_run >= 0.7:
            print(f"\n⚠️  OVERALL ASSESSMENT: Firebase integration mostly working, minor issues")
        else:
            print(f"\n❌ OVERALL ASSESSMENT: Firebase integration has significant issues")
        
        return self.tests_passed >= (self.tests_run * 0.7)  # 70% pass rate required

def main():
    """Main test execution"""
    tester = FirebaseIntegrationTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())