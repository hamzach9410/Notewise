import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Image,
  useColorScheme,
} from "react-native";
import { Eye, EyeOff, User, Mail, Lock, LogIn } from "lucide-react-native";
import { AuthService, AuthSession } from "../services/AuthService";
import { logger } from "../utils/logger";

interface LoginScreenProps {
  onLogin: (email: string) => void;
}

type AuthMode = "LOGIN" | "SIGNUP" | "FORGOT" | "OTP" | "RESET";

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Animation values
  const fadeAnim = useState(new Animated.Value(0.2))[0];

  const resetForm = () => {
    setPassword("");
    setConfirmPassword("");
    setOtp("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  useEffect(() => {
    resetForm();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [mode]);

  const handleSignup = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !firstName || !lastName || !password) {
      Alert.alert("Missing Fields", "Please fill in all information.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Match Error", "Passwords do not match.");
      return;
    }

    // Password Complexity Validation (International Standards)
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;

    if (!isLongEnough) {
      Alert.alert("Weak Password", "Password must be 8+ characters.");
      return;
    }
    if (!hasUpperCase || !hasLowerCase || !hasNumber || !hasSymbol) {
      Alert.alert("Security Requirement", "Password must include Uppercase, Lowercase, Number and Symbol.");
      return;
    }

    try {
      setLoading(true);
      const session = await AuthService.signup({
        email: cleanEmail,
        firstName,
        lastName,
        password,
      });
      onLogin(session.email);
    } catch (error: any) {
      Alert.alert("Signup Failed", "Identity could not be created.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      Alert.alert("Incomplete", "Email and password required.");
      return;
    }
    try {
      setLoading(true);
      const session = await AuthService.login(cleanEmail, password);
      onLogin(session.email);
    } catch (error: any) {
      const msg =
        error.message === "USER_NOT_FOUND"
          ? "User not found."
          : "Invalid credentials.";
      Alert.alert("Access Denied", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    try {
      setLoading(true);
      await AuthService.requestOtp(cleanEmail);
      logger.info('OTP requested for recovery:', cleanEmail);
      setMode("OTP");
    } catch (error: any) {
      logger.error('Email recovery request failed:', cleanEmail);
      Alert.alert("Identity Error", "Account not found for this email.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!otp) return;
    try {
      setLoading(true);
      await AuthService.verifyOtp(cleanEmail, otp);
      logger.info('OTP verification successful for:', cleanEmail);
      setMode("RESET");
    } catch (error: any) {
      const msg = error.message === "OTP_EXPIRED" 
        ? "This code has expired. Please request a new one." 
        : "The code you entered is incorrect.";
      Alert.alert("Verification Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!otp || !password) return;

    // Enforce full security standards on reset
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;

    if (!isLongEnough || !hasUpperCase || !hasLowerCase || !hasNumber || !hasSymbol) {
      Alert.alert("Pattern Error", "New password must include 8+ chars, Uppercase, Lowercase, Number, and Symbol.");
      return;
    }

    try {
      setLoading(true);
      await AuthService.resetPassword(cleanEmail, otp, password);
      Alert.alert("Success", "Your vault has been unlocked with your new credentials.");
      setMode("LOGIN");
      setPassword("");
      setOtp("");
    } catch (error: any) {
      Alert.alert("Reset Failed", "Could not update credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    try {
      setLoading(true);
      const session = await AuthService.socialLogin(provider);
      onLogin(session.email);
    } catch (error: any) {
      Alert.alert("Social Auth Failed", `Could not connect to ${provider}.`);
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    setValue: (v: string) => void,
    placeholder: string,
    secure = false,
    showSecure?: boolean,
    toggleSecure?: () => void,
    icon?: React.ReactNode,
  ) => (
    <View className="mb-5">
      <Text className="text-slate-500 dark:text-[#94A3B8] text-[10px] font-bold uppercase tracking-widest mb-1.5 ml-1 opacity-70">
        {label}
      </Text>
      <View className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl h-12 px-4 flex-row items-center">
        {icon && (
          <View className="mr-3.5 opacity-60 dark:opacity-50">{icon}</View>
        )}
        <TextInput
          className="flex-1 text-slate-900 dark:text-white text-sm h-full font-medium"
          editable={!loading}
          value={value}
          onChangeText={setValue}
          placeholder={placeholder}
          placeholderTextColor={isDark ? "#475569" : "#94A3B8"}
          secureTextEntry={secure && !showSecure}
          autoCapitalize="none"
          selectionColor="#8B5CF6"
        />
        {secure && toggleSecure && (
          <TouchableOpacity onPress={toggleSecure} className="p-2">
            {showSecure ? (
              <EyeOff size={20} color="#8B5CF6" />
            ) : (
              <Eye size={20} color="#8B5CF6" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderSocialButtons = () => (
    <View className="mt-6">
      {/* OR Divider */}
      <View className="flex-row items-center mb-4">
        <View className="flex-1 h-[0.5px] bg-slate-200 dark:bg-white/10" />
        <Text className="mx-4 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest">
          or continue with
        </Text>
        <View className="flex-1 h-[0.5px] bg-slate-200 dark:bg-white/10" />
      </View>

      <View className="flex-row gap-4">
        {/* Google Button */}
        <TouchableOpacity
          disabled={loading}
          onPress={() => handleSocialLogin('google')}
          className={`flex-1 h-12 ${loading ? 'opacity-50' : 'opacity-100'} bg-slate-100 dark:bg-white/5 rounded-2xl items-center justify-center flex-row`}
        >
          <Image
            source={
              isDark
                ? require("../../assets/images/google-logo-white.png")
                : require("../../assets/images/google-logo-black.png")
            }
            style={{ width: 22, height: 22, marginRight: 8 }}
            resizeMode="contain"
          />
          <Text className="text-slate-700 dark:text-slate-200 font-bold text-sm">
            Google
          </Text>
        </TouchableOpacity>

        {/* Apple Button */}
        <TouchableOpacity
          disabled={loading}
          onPress={() => handleSocialLogin('apple')}
          className={`flex-1 h-12 ${loading ? 'opacity-50' : 'opacity-100'} bg-slate-100 dark:bg-white/5 rounded-2xl items-center justify-center flex-row`}
        >
          <Image
            source={
              isDark
                ? require("../../assets/images/apple-logo-white.png")
                : require("../../assets/images/apple-logo-black.png")
            }
            style={{ width: 22, height: 22, marginRight: 8 }}
            resizeMode="contain"
          />
          <Text className="text-slate-700 dark:text-slate-200 font-bold text-sm">
            Apple
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-[#09090b]">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          className="px-6 py-8"
        >
          {/* Header Branding - Conditionally Sized for Login vs Signup */}
          <View
            className={`items-center ${mode === "SIGNUP" ? "mb-4 mt-6" : "mb-10 mt-12"}`}
          >
            <View
              className={`${mode === "SIGNUP" ? "w-24 h-24" : "w-32 h-32"} dark:bg-[#09090B] rounded-[48px] mb-2 items-center justify-center`}
            >
              <Image
                source={
                  isDark
                    ? require("../../assets/images/splash-dark.png")
                    : require("../../assets/images/splash-light.png")
                }
                style={{ width: "100%", height: "100%" }}
                resizeMode="contain"
              />
            </View>
            <Text
              className={`${mode === "SIGNUP" ? "text-3xl" : "text-4xl"} font-bold text-slate-900 dark:text-white tracking-tighter mb-1`}
            >
              NoteWise
            </Text>
            <Text className="text-slate-500 dark:text-slate-400 text-center text-xs px-8 font-medium italic opacity-80">
              "Remember what you want to do"
            </Text>
          </View>

          <Animated.View style={{ opacity: fadeAnim }} className="w-full">
            <View className="bg-white dark:bg-white/5 p-6 rounded-[40px] border border-slate-200/60 dark:border-white/10 shadow-lg shadow-black/5 dark:shadow-none overflow-hidden">
              {/* Login / Sign Up Tabs */}
              <View className="flex-row items-center mb-6 border-b border-slate-100 dark:border-white/5">
                <TouchableOpacity
                  onPress={() => {
                    setMode("LOGIN");
                    fadeAnim.setValue(0.5);
                  }}
                  className={`flex-1 py-4 items-center ${mode === "LOGIN" ? "border-b-2 border-aiPurple" : ""}`}
                >
                  <Text
                    className={`text-sm font-bold ${mode === "LOGIN" ? "text-aiPurple" : "text-[#475569]"}`}
                  >
                    Login
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setMode("SIGNUP");
                    fadeAnim.setValue(0.5);
                  }}
                  className={`flex-1 py-4 items-center ${mode === "SIGNUP" ? "border-b-2 border-aiPurple" : ""}`}
                >
                  <Text
                    className={`text-sm font-bold ${mode === "SIGNUP" ? "text-aiPurple" : "text-[#475569]"}`}
                  >
                    Sign Up
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Login View */}
              {mode === "LOGIN" && (
                <View>
                  {renderInput(
                    "Email Address",
                    email,
                    setEmail,
                    "email@example.com",
                    false,
                    false,
                    undefined,
                    <Mail size={18} color={isDark ? "#94A3B8" : "#64748B"} />,
                  )}
                  {renderInput(
                    "Master Password",
                    password,
                    setPassword,
                    "••••••••••••",
                    true,
                    showPassword,
                    () => setShowPassword(!showPassword),
                    <Lock size={18} color={isDark ? "#94A3B8" : "#64748B"} />,
                  )}

                  <TouchableOpacity
                    onPress={() => setMode("FORGOT")}
                    className="self-end mb-6 mr-1"
                  >
                    <Text className="text-aiPurple-light text-sm font-semibold opacity-80">
                      Forgot Password?
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    disabled={loading}
                    onPress={handleLogin}
                    className={`w-full h-12 ${loading ? 'opacity-50' : 'opacity-100'} bg-aiPurple rounded-2xl items-center justify-center flex-row shadow-xl shadow-aiPurple/30`}
                  >
                    <Text className="text-white font-bold text-base mr-2">
                      {loading ? "Logging in..." : "Login"}
                    </Text>
                    {!loading && (
                      <Text className="text-white font-bold text-base">➔</Text>
                    )}
                  </TouchableOpacity>

                  {renderSocialButtons()}
                </View>
              )}

              {/* Signup View */}
              {mode === "SIGNUP" && (
                <View>
                  <Text className="text-slate-400 dark:text-slate-500 text-xs mb-6 font-medium text-center uppercase tracking-widest px-4">
                    Create your secure NoteWise Account.
                  </Text>

                  <View className="flex-row gap-4">
                    <View className="flex-1">
                      {renderInput(
                        "First Name",
                        firstName,
                        setFirstName,
                        "e.g. John",
                        false,
                        false,
                        undefined,
                        <User
                          size={18}
                          color={isDark ? "#94A3B8" : "#64748B"}
                        />,
                      )}
                    </View>
                    <View className="flex-1">
                      {renderInput(
                        "Last Name",
                        lastName,
                        setLastName,
                        "e.g. Doe",
                        false,
                        false,
                        undefined,
                        <User
                          size={18}
                          color={isDark ? "#94A3B8" : "#64748B"}
                        />,
                      )}
                    </View>
                  </View>
                  {renderInput(
                    "Email Address",
                    email,
                    setEmail,
                    "email@example.com",
                    false,
                    false,
                    undefined,
                    <Mail size={18} color={isDark ? "#94A3B8" : "#64748B"} />,
                  )}
                  {renderInput(
                    "Create Password",
                    password,
                    setPassword,
                    "Password",
                    true,
                    showPassword,
                    () => setShowPassword(!showPassword),
                    <Lock size={18} color={isDark ? "#94A3B8" : "#64748B"} />,
                  )}
                  {renderInput(
                    "Confirm Password",
                    confirmPassword,
                    setConfirmPassword,
                    "Confirm Password",
                    true,
                    showConfirmPassword,
                    () => setShowConfirmPassword(!showConfirmPassword),
                    <Lock size={18} color={isDark ? "#94A3B8" : "#64748B"} />,
                  )}

                  <TouchableOpacity
                    disabled={loading}
                    onPress={handleSignup}
                    className={`w-full h-12 ${loading ? 'opacity-50' : 'opacity-100'} bg-aiPurple rounded-2xl items-center justify-center mt-2 flex-row shadow-xl shadow-aiPurple/30`}
                  >
                    <Text className="text-white font-bold text-base mr-2">
                      {loading ? "Signing up..." : "Sign Up"}
                    </Text>
                    {!loading && (
                      <Text className="text-white font-bold text-base">➔</Text>
                    )}
                  </TouchableOpacity>

                  {renderSocialButtons()}
                </View>
              )}

              {/* Forgot Password View */}
              {(mode === "FORGOT" || mode === "OTP" || mode === "RESET") && (
                <View>
                  {mode === "FORGOT" && (
                    <>
                      <Text className="text-slate-900 dark:text-white text-lg font-bold mb-2">
                        Recover Email
                      </Text>
                      <Text className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                        Enter your email to receive a recovery OTP.
                      </Text>
                      {renderInput(
                        "Email",
                        email,
                        setEmail,
                        "recovery@email.com",
                      )}
                      <TouchableOpacity
                        disabled={loading}
                        onPress={handleRequestOtp}
                        className={`w-full h-14 ${loading ? 'opacity-50' : 'opacity-100'} bg-aiPurple rounded-2xl items-center justify-center mt-2`}
                      >
                        <Text className="text-white font-bold text-lg">
                          Send OTP
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {mode === "OTP" && (
                    <>
                      <Text className="text-slate-900 dark:text-white text-lg font-bold mb-2">
                        Verify OTP
                      </Text>
                      <Text className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                        A OTP has been send for {email}.
                      </Text>
                      {renderInput("6-Digit Code", otp, setOtp, "123456")}
                      <TouchableOpacity
                        disabled={loading}
                        onPress={handleVerifyOtp}
                        className={`w-full h-14 ${loading ? 'opacity-50' : 'opacity-100'} bg-aiPurple rounded-2xl items-center justify-center mt-2`}
                      >
                        <Text className="text-white font-bold text-lg">
                          Verify Identity
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {mode === "RESET" && (
                    <>
                      <Text className="text-slate-900 dark:text-white text-lg font-bold mb-2">
                        New Password
                      </Text>
                      <Text className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                        Set a new password for your account.
                      </Text>
                      {renderInput(
                        "New Password",
                        password,
                        setPassword,
                        "********",
                        true,
                        showPassword,
                        () => setShowPassword(!showPassword),
                      )}
                      <TouchableOpacity
                        disabled={loading}
                        onPress={handleResetPassword}
                        className={`w-full h-14 ${loading ? 'opacity-50' : 'opacity-100'} bg-aiPurple rounded-2xl items-center justify-center mt-2`}
                      >
                        <Text className="text-white font-bold text-lg">
                          Save & Login
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  <TouchableOpacity
                    onPress={() => setMode("LOGIN")}
                    className="mt-6 items-center"
                  >
                    <Text className="text-slate-500 dark:text-slate-400 font-bold">
                      Back to Login
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </Animated.View>

          <View className="items-center mt-auto pb-10 pt-4 flex-row justify-center">
            <Text className="text-slate-400 dark:text-slate-600 text-[10px] font-bold uppercase tracking-[3px] mr-2">
              Powered by
            </Text>
            <View className="flex-row items-center bg-slate-100 dark:bg-white/5 py-2 px-4 rounded-full border border-slate-200 dark:border-white/10">
              <Image
                source={require("../../assets/images/synavos-logo.png")}
                style={{ width: 18, height: 18, marginRight: 8 }}
                resizeMode="contain"
              />
              <Text className="text-slate-700 dark:text-slate-300 font-extrabold text-xs tracking-wider">
                SYNAVOS
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
