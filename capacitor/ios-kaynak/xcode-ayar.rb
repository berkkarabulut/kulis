# Xcode proje ayarları (capacitor-ios.yml çağırır): ruby xcode-ayar.rb App.xcodeproj <derleme_no>
require "xcodeproj"
proj = Xcodeproj::Project.open(ARGV[0])
no = ARGV[1] || "1"
t = proj.targets.find { |x| x.name == "App" } or abort("App hedefi yok")
grup = proj.main_group.children.find { |g| g.respond_to?(:path) && g.path == "App" } || proj.main_group
# GoogleService-Info.plist uygulamanın içine girsin
unless t.resources_build_phase.files_references.any? { |f| f && f.path.to_s.end_with?("GoogleService-Info.plist") }
  ref = grup.new_reference("GoogleService-Info.plist")
  t.resources_build_phase.add_file_reference(ref)
end
# Gelen arama ekranı (KulisArama.swift) derlemeye girsin
unless t.source_build_phase.files_references.any? { |f| f && f.path.to_s.end_with?("KulisArama.swift") }
  t.source_build_phase.add_file_reference(grup.new_reference("KulisArama.swift"))
end
grup.new_reference("App.entitlements") unless grup.files.any? { |f| f.path.to_s.end_with?("App.entitlements") }
t.build_configurations.each do |c|
  s = c.build_settings
  s["PRODUCT_BUNDLE_IDENTIFIER"] = "com.kulistr.app"
  s["CODE_SIGN_ENTITLEMENTS"] = "App/App.entitlements"
  s["MARKETING_VERSION"] = "1.5"
  s["IPHONEOS_DEPLOYMENT_TARGET"] = "15.0"   # satın alma eklentisi (StoreKit 2) iOS 15 istiyor
  s["CURRENT_PROJECT_VERSION"] = no
  s["TARGETED_DEVICE_FAMILY"] = "1,2"        # iPhone + iPad (1.1). Apple bir kez iPad'e açılınca geri almaya izin vermiyor
  s["ASSETCATALOG_COMPILER_APPICON_NAME"] = "AppIcon"
  # İmzalı derleme (Apple anahtarı varsa): sadece App hedefi elle imzalanır, Pods hedeflerine dokunulmaz
  if ENV["PROFIL"].to_s != "" && ENV["TEAM_ID"].to_s != ""
    s["CODE_SIGN_STYLE"] = "Manual"
    s["DEVELOPMENT_TEAM"] = ENV["TEAM_ID"]
    s["CODE_SIGN_IDENTITY"] = "Apple Distribution"
    s["CODE_SIGN_IDENTITY[sdk=iphoneos*]"] = "Apple Distribution"
    s["PROVISIONING_PROFILE_SPECIFIER"] = ENV["PROFIL"]
  end
end
proj.save
puts "Xcode ayarı tamam (derleme #{no})"
