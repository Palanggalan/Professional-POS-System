pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // JitPack for ZXing Embedded if needed, though mostly on MavenCentral now
        maven { url = java.net.URI("https://jitpack.io") }
    }
}

rootProject.name = "MyRetailPOSSetup"
include(":app")
