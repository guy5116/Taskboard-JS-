{
	description = "taskboard - full-stack JS + PostgreSQL dev environment";

	inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

	outputs = { self, nixpkgs }:
		let
			systems = [ "x86_64-linux" "aarch64-linux"  ];

			forAllSystems = f:
				nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
		in
		{
			devShells = forAllSystems ( pkgs: {
				default = pkgs.mkShell {
					packages = with pkgs; [
						nodejs_22
						postgresql
						gnumake
						gcc
						python3
					];

					shellHook = ''
						export DATABASE_URL="postgres://taskboard:devpassword@localhost:5432/taskboard"
						export PORT=3000
						echo "taskboard dev shell - node $(node --version)"
					'';
				};
			});
		};
}
