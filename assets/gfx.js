/* three.js r128 post-processing (MIT, three.js authors) */
( function () {

	/**
 * Full-screen textured quad shader
 */
	var CopyShader = {
		uniforms: {
			'tDiffuse': {
				value: null
			},
			'opacity': {
				value: 1.0
			}
		},
		vertexShader:
  /* glsl */
  `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
		fragmentShader:
  /* glsl */
  `

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;

		}`
	};

	THREE.CopyShader = CopyShader;

} )();

( function () {

	/**
 * Luminosity
 * http://en.wikipedia.org/wiki/Luminosity
 */

	const LuminosityHighPassShader = {
		shaderID: 'luminosityHighPass',
		uniforms: {
			'tDiffuse': {
				value: null
			},
			'luminosityThreshold': {
				value: 1.0
			},
			'smoothWidth': {
				value: 1.0
			},
			'defaultColor': {
				value: new THREE.Color( 0x000000 )
			},
			'defaultOpacity': {
				value: 0.0
			}
		},
		vertexShader:
  /* glsl */
  `

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
		fragmentShader:
  /* glsl */
  `

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`
	};

	THREE.LuminosityHighPassShader = LuminosityHighPassShader;

} )();

( function () {

	class EffectComposer {

		constructor( renderer, renderTarget ) {

			this.renderer = renderer;

			if ( renderTarget === undefined ) {

				const parameters = {
					minFilter: THREE.LinearFilter,
					magFilter: THREE.LinearFilter,
					format: THREE.RGBAFormat
				};
				const size = renderer.getSize( new THREE.Vector2() );
				this._pixelRatio = renderer.getPixelRatio();
				this._width = size.width;
				this._height = size.height;
				renderTarget = new THREE.WebGLRenderTarget( this._width * this._pixelRatio, this._height * this._pixelRatio, parameters );
				renderTarget.texture.name = 'EffectComposer.rt1';

			} else {

				this._pixelRatio = 1;
				this._width = renderTarget.width;
				this._height = renderTarget.height;

			}

			this.renderTarget1 = renderTarget;
			this.renderTarget2 = renderTarget.clone();
			this.renderTarget2.texture.name = 'EffectComposer.rt2';
			this.writeBuffer = this.renderTarget1;
			this.readBuffer = this.renderTarget2;
			this.renderToScreen = true;
			this.passes = []; // dependencies

			if ( THREE.CopyShader === undefined ) {

				console.error( 'THREE.EffectComposer relies on THREE.CopyShader' );

			}

			if ( THREE.ShaderPass === undefined ) {

				console.error( 'THREE.EffectComposer relies on THREE.ShaderPass' );

			}

			this.copyPass = new THREE.ShaderPass( THREE.CopyShader );
			this.clock = new THREE.Clock();

		}

		swapBuffers() {

			const tmp = this.readBuffer;
			this.readBuffer = this.writeBuffer;
			this.writeBuffer = tmp;

		}

		addPass( pass ) {

			this.passes.push( pass );
			pass.setSize( this._width * this._pixelRatio, this._height * this._pixelRatio );

		}

		insertPass( pass, index ) {

			this.passes.splice( index, 0, pass );
			pass.setSize( this._width * this._pixelRatio, this._height * this._pixelRatio );

		}

		removePass( pass ) {

			const index = this.passes.indexOf( pass );

			if ( index !== - 1 ) {

				this.passes.splice( index, 1 );

			}

		}

		isLastEnabledPass( passIndex ) {

			for ( let i = passIndex + 1; i < this.passes.length; i ++ ) {

				if ( this.passes[ i ].enabled ) {

					return false;

				}

			}

			return true;

		}

		render( deltaTime ) {

			// deltaTime value is in seconds
			if ( deltaTime === undefined ) {

				deltaTime = this.clock.getDelta();

			}

			const currentRenderTarget = this.renderer.getRenderTarget();
			let maskActive = false;

			for ( let i = 0, il = this.passes.length; i < il; i ++ ) {

				const pass = this.passes[ i ];
				if ( pass.enabled === false ) continue;
				pass.renderToScreen = this.renderToScreen && this.isLastEnabledPass( i );
				pass.render( this.renderer, this.writeBuffer, this.readBuffer, deltaTime, maskActive );

				if ( pass.needsSwap ) {

					if ( maskActive ) {

						const context = this.renderer.getContext();
						const stencil = this.renderer.state.buffers.stencil; //context.stencilFunc( context.NOTEQUAL, 1, 0xffffffff );

						stencil.setFunc( context.NOTEQUAL, 1, 0xffffffff );
						this.copyPass.render( this.renderer, this.writeBuffer, this.readBuffer, deltaTime ); //context.stencilFunc( context.EQUAL, 1, 0xffffffff );

						stencil.setFunc( context.EQUAL, 1, 0xffffffff );

					}

					this.swapBuffers();

				}

				if ( THREE.MaskPass !== undefined ) {

					if ( pass instanceof THREE.MaskPass ) {

						maskActive = true;

					} else if ( pass instanceof THREE.ClearMaskPass ) {

						maskActive = false;

					}

				}

			}

			this.renderer.setRenderTarget( currentRenderTarget );

		}

		reset( renderTarget ) {

			if ( renderTarget === undefined ) {

				const size = this.renderer.getSize( new THREE.Vector2() );
				this._pixelRatio = this.renderer.getPixelRatio();
				this._width = size.width;
				this._height = size.height;
				renderTarget = this.renderTarget1.clone();
				renderTarget.setSize( this._width * this._pixelRatio, this._height * this._pixelRatio );

			}

			this.renderTarget1.dispose();
			this.renderTarget2.dispose();
			this.renderTarget1 = renderTarget;
			this.renderTarget2 = renderTarget.clone();
			this.writeBuffer = this.renderTarget1;
			this.readBuffer = this.renderTarget2;

		}

		setSize( width, height ) {

			this._width = width;
			this._height = height;
			const effectiveWidth = this._width * this._pixelRatio;
			const effectiveHeight = this._height * this._pixelRatio;
			this.renderTarget1.setSize( effectiveWidth, effectiveHeight );
			this.renderTarget2.setSize( effectiveWidth, effectiveHeight );

			for ( let i = 0; i < this.passes.length; i ++ ) {

				this.passes[ i ].setSize( effectiveWidth, effectiveHeight );

			}

		}

		setPixelRatio( pixelRatio ) {

			this._pixelRatio = pixelRatio;
			this.setSize( this._width, this._height );

		}

	}

	class Pass {

		constructor() {

			// if set to true, the pass is processed by the composer
			this.enabled = true; // if set to true, the pass indicates to swap read and write buffer after rendering

			this.needsSwap = true; // if set to true, the pass clears its buffer before rendering

			this.clear = false; // if set to true, the result of the pass is rendered to screen. This is set automatically by EffectComposer.

			this.renderToScreen = false;

		}

		setSize( ) {}

		render( ) {

			console.error( 'THREE.Pass: .render() must be implemented in derived pass.' );

		}

	} // Helper for passes that need to fill the viewport with a single quad.


	const _camera = new THREE.OrthographicCamera( - 1, 1, 1, - 1, 0, 1 ); // https://github.com/mrdoob/three.js/pull/21358


	const _geometry = new THREE.BufferGeometry();

	_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( [ - 1, 3, 0, - 1, - 1, 0, 3, - 1, 0 ], 3 ) );

	_geometry.setAttribute( 'uv', new THREE.Float32BufferAttribute( [ 0, 2, 0, 0, 2, 0 ], 2 ) );

	class FullScreenQuad {

		constructor( material ) {

			this._mesh = new THREE.Mesh( _geometry, material );

		}

		dispose() {

			this._mesh.geometry.dispose();

		}

		render( renderer ) {

			renderer.render( this._mesh, _camera );

		}

		get material() {

			return this._mesh.material;

		}

		set material( value ) {

			this._mesh.material = value;

		}

	}

	THREE.EffectComposer = EffectComposer;
	THREE.FullScreenQuad = FullScreenQuad;
	THREE.Pass = Pass;

} )();

( function () {

	class RenderPass extends THREE.Pass {

		constructor( scene, camera, overrideMaterial, clearColor, clearAlpha ) {

			super();
			this.scene = scene;
			this.camera = camera;
			this.overrideMaterial = overrideMaterial;
			this.clearColor = clearColor;
			this.clearAlpha = clearAlpha !== undefined ? clearAlpha : 0;
			this.clear = true;
			this.clearDepth = false;
			this.needsSwap = false;
			this._oldClearColor = new THREE.Color();

		}

		render( renderer, writeBuffer, readBuffer
			/*, deltaTime, maskActive */
		) {

			const oldAutoClear = renderer.autoClear;
			renderer.autoClear = false;
			let oldClearAlpha, oldOverrideMaterial;

			if ( this.overrideMaterial !== undefined ) {

				oldOverrideMaterial = this.scene.overrideMaterial;
				this.scene.overrideMaterial = this.overrideMaterial;

			}

			if ( this.clearColor ) {

				renderer.getClearColor( this._oldClearColor );
				oldClearAlpha = renderer.getClearAlpha();
				renderer.setClearColor( this.clearColor, this.clearAlpha );

			}

			if ( this.clearDepth ) {

				renderer.clearDepth();

			}

			renderer.setRenderTarget( this.renderToScreen ? null : readBuffer ); // TODO: Avoid using autoClear properties, see https://github.com/mrdoob/three.js/pull/15571#issuecomment-465669600

			if ( this.clear ) renderer.clear( renderer.autoClearColor, renderer.autoClearDepth, renderer.autoClearStencil );
			renderer.render( this.scene, this.camera );

			if ( this.clearColor ) {

				renderer.setClearColor( this._oldClearColor, oldClearAlpha );

			}

			if ( this.overrideMaterial !== undefined ) {

				this.scene.overrideMaterial = oldOverrideMaterial;

			}

			renderer.autoClear = oldAutoClear;

		}

	}

	THREE.RenderPass = RenderPass;

} )();

( function () {

	class ShaderPass extends THREE.Pass {

		constructor( shader, textureID ) {

			super();
			this.textureID = textureID !== undefined ? textureID : 'tDiffuse';

			if ( shader instanceof THREE.ShaderMaterial ) {

				this.uniforms = shader.uniforms;
				this.material = shader;

			} else if ( shader ) {

				this.uniforms = THREE.UniformsUtils.clone( shader.uniforms );
				this.material = new THREE.ShaderMaterial( {
					defines: Object.assign( {}, shader.defines ),
					uniforms: this.uniforms,
					vertexShader: shader.vertexShader,
					fragmentShader: shader.fragmentShader
				} );

			}

			this.fsQuad = new THREE.FullScreenQuad( this.material );

		}

		render( renderer, writeBuffer, readBuffer
			/*, deltaTime, maskActive */
		) {

			if ( this.uniforms[ this.textureID ] ) {

				this.uniforms[ this.textureID ].value = readBuffer.texture;

			}

			this.fsQuad.material = this.material;

			if ( this.renderToScreen ) {

				renderer.setRenderTarget( null );
				this.fsQuad.render( renderer );

			} else {

				renderer.setRenderTarget( writeBuffer ); // TODO: Avoid using autoClear properties, see https://github.com/mrdoob/three.js/pull/15571#issuecomment-465669600

				if ( this.clear ) renderer.clear( renderer.autoClearColor, renderer.autoClearDepth, renderer.autoClearStencil );
				this.fsQuad.render( renderer );

			}

		}

	}

	THREE.ShaderPass = ShaderPass;

} )();

( function () {

	/**
 * UnrealBloomPass is inspired by the bloom pass of Unreal Engine. It creates a
 * mip map chain of bloom textures and blurs them with different radii. Because
 * of the weighted combination of mips, and because larger blurs are done on
 * higher mips, this effect provides good quality and performance.
 *
 * Reference:
 * - https://docs.unrealengine.com/latest/INT/Engine/Rendering/PostProcessEffects/Bloom/
 */

	class UnrealBloomPass extends THREE.Pass {

		constructor( resolution, strength, radius, threshold ) {

			super();
			this.strength = strength !== undefined ? strength : 1;
			this.radius = radius;
			this.threshold = threshold;
			this.resolution = resolution !== undefined ? new THREE.Vector2( resolution.x, resolution.y ) : new THREE.Vector2( 256, 256 ); // create color only once here, reuse it later inside the render function

			this.clearColor = new THREE.Color( 0, 0, 0 ); // render targets

			const pars = {
				minFilter: THREE.LinearFilter,
				magFilter: THREE.LinearFilter,
				format: THREE.RGBAFormat
			};
			this.renderTargetsHorizontal = [];
			this.renderTargetsVertical = [];
			this.nMips = 5;
			let resx = Math.round( this.resolution.x / 2 );
			let resy = Math.round( this.resolution.y / 2 );
			this.renderTargetBright = new THREE.WebGLRenderTarget( resx, resy, pars );
			this.renderTargetBright.texture.name = 'UnrealBloomPass.bright';
			this.renderTargetBright.texture.generateMipmaps = false;

			for ( let i = 0; i < this.nMips; i ++ ) {

				const renderTargetHorizonal = new THREE.WebGLRenderTarget( resx, resy, pars );
				renderTargetHorizonal.texture.name = 'UnrealBloomPass.h' + i;
				renderTargetHorizonal.texture.generateMipmaps = false;
				this.renderTargetsHorizontal.push( renderTargetHorizonal );
				const renderTargetVertical = new THREE.WebGLRenderTarget( resx, resy, pars );
				renderTargetVertical.texture.name = 'UnrealBloomPass.v' + i;
				renderTargetVertical.texture.generateMipmaps = false;
				this.renderTargetsVertical.push( renderTargetVertical );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			} // luminosity high pass material


			if ( THREE.LuminosityHighPassShader === undefined ) console.error( 'THREE.UnrealBloomPass relies on THREE.LuminosityHighPassShader' );
			const highPassShader = THREE.LuminosityHighPassShader;
			this.highPassUniforms = THREE.UniformsUtils.clone( highPassShader.uniforms );
			this.highPassUniforms[ 'luminosityThreshold' ].value = threshold;
			this.highPassUniforms[ 'smoothWidth' ].value = 0.01;
			this.materialHighPassFilter = new THREE.ShaderMaterial( {
				uniforms: this.highPassUniforms,
				vertexShader: highPassShader.vertexShader,
				fragmentShader: highPassShader.fragmentShader,
				defines: {}
			} ); // Gaussian Blur Materials

			this.separableBlurMaterials = [];
			const kernelSizeArray = [ 3, 5, 7, 9, 11 ];
			resx = Math.round( this.resolution.x / 2 );
			resy = Math.round( this.resolution.y / 2 );

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.separableBlurMaterials.push( this.getSeperableBlurMaterial( kernelSizeArray[ i ] ) );
				this.separableBlurMaterials[ i ].uniforms[ 'texSize' ].value = new THREE.Vector2( resx, resy );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			} // Composite material


			this.compositeMaterial = this.getCompositeMaterial( this.nMips );
			this.compositeMaterial.uniforms[ 'blurTexture1' ].value = this.renderTargetsVertical[ 0 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture2' ].value = this.renderTargetsVertical[ 1 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture3' ].value = this.renderTargetsVertical[ 2 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture4' ].value = this.renderTargetsVertical[ 3 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture5' ].value = this.renderTargetsVertical[ 4 ].texture;
			this.compositeMaterial.uniforms[ 'bloomStrength' ].value = strength;
			this.compositeMaterial.uniforms[ 'bloomRadius' ].value = 0.1;
			this.compositeMaterial.needsUpdate = true;
			const bloomFactors = [ 1.0, 0.8, 0.6, 0.4, 0.2 ];
			this.compositeMaterial.uniforms[ 'bloomFactors' ].value = bloomFactors;
			this.bloomTintColors = [ new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ) ];
			this.compositeMaterial.uniforms[ 'bloomTintColors' ].value = this.bloomTintColors; // copy material

			if ( THREE.CopyShader === undefined ) {

				console.error( 'THREE.UnrealBloomPass relies on THREE.CopyShader' );

			}

			const copyShader = THREE.CopyShader;
			this.copyUniforms = THREE.UniformsUtils.clone( copyShader.uniforms );
			this.copyUniforms[ 'opacity' ].value = 1.0;
			this.materialCopy = new THREE.ShaderMaterial( {
				uniforms: this.copyUniforms,
				vertexShader: copyShader.vertexShader,
				fragmentShader: copyShader.fragmentShader,
				blending: THREE.AdditiveBlending,
				depthTest: false,
				depthWrite: false,
				transparent: true
			} );
			this.enabled = true;
			this.needsSwap = false;
			this._oldClearColor = new THREE.Color();
			this.oldClearAlpha = 1;
			this.basic = new THREE.MeshBasicMaterial();
			this.fsQuad = new THREE.FullScreenQuad( null );

		}

		dispose() {

			for ( let i = 0; i < this.renderTargetsHorizontal.length; i ++ ) {

				this.renderTargetsHorizontal[ i ].dispose();

			}

			for ( let i = 0; i < this.renderTargetsVertical.length; i ++ ) {

				this.renderTargetsVertical[ i ].dispose();

			}

			this.renderTargetBright.dispose();

		}

		setSize( width, height ) {

			let resx = Math.round( width / 2 );
			let resy = Math.round( height / 2 );
			this.renderTargetBright.setSize( resx, resy );

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.renderTargetsHorizontal[ i ].setSize( resx, resy );
				this.renderTargetsVertical[ i ].setSize( resx, resy );
				this.separableBlurMaterials[ i ].uniforms[ 'texSize' ].value = new THREE.Vector2( resx, resy );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			}

		}

		render( renderer, writeBuffer, readBuffer, deltaTime, maskActive ) {

			renderer.getClearColor( this._oldClearColor );
			this.oldClearAlpha = renderer.getClearAlpha();
			const oldAutoClear = renderer.autoClear;
			renderer.autoClear = false;
			renderer.setClearColor( this.clearColor, 0 );
			if ( maskActive ) renderer.state.buffers.stencil.setTest( false ); // Render input to screen

			if ( this.renderToScreen ) {

				this.fsQuad.material = this.basic;
				this.basic.map = readBuffer.texture;
				renderer.setRenderTarget( null );
				renderer.clear();
				this.fsQuad.render( renderer );

			} // 1. Extract Bright Areas


			this.highPassUniforms[ 'tDiffuse' ].value = readBuffer.texture;
			this.highPassUniforms[ 'luminosityThreshold' ].value = this.threshold;
			this.fsQuad.material = this.materialHighPassFilter;
			renderer.setRenderTarget( this.renderTargetBright );
			renderer.clear();
			this.fsQuad.render( renderer ); // 2. Blur All the mips progressively

			let inputRenderTarget = this.renderTargetBright;

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.fsQuad.material = this.separableBlurMaterials[ i ];
				this.separableBlurMaterials[ i ].uniforms[ 'colorTexture' ].value = inputRenderTarget.texture;
				this.separableBlurMaterials[ i ].uniforms[ 'direction' ].value = UnrealBloomPass.BlurDirectionX;
				renderer.setRenderTarget( this.renderTargetsHorizontal[ i ] );
				renderer.clear();
				this.fsQuad.render( renderer );
				this.separableBlurMaterials[ i ].uniforms[ 'colorTexture' ].value = this.renderTargetsHorizontal[ i ].texture;
				this.separableBlurMaterials[ i ].uniforms[ 'direction' ].value = UnrealBloomPass.BlurDirectionY;
				renderer.setRenderTarget( this.renderTargetsVertical[ i ] );
				renderer.clear();
				this.fsQuad.render( renderer );
				inputRenderTarget = this.renderTargetsVertical[ i ];

			} // Composite All the mips


			this.fsQuad.material = this.compositeMaterial;
			this.compositeMaterial.uniforms[ 'bloomStrength' ].value = this.strength;
			this.compositeMaterial.uniforms[ 'bloomRadius' ].value = this.radius;
			this.compositeMaterial.uniforms[ 'bloomTintColors' ].value = this.bloomTintColors;
			renderer.setRenderTarget( this.renderTargetsHorizontal[ 0 ] );
			renderer.clear();
			this.fsQuad.render( renderer ); // Blend it additively over the input texture

			this.fsQuad.material = this.materialCopy;
			this.copyUniforms[ 'tDiffuse' ].value = this.renderTargetsHorizontal[ 0 ].texture;
			if ( maskActive ) renderer.state.buffers.stencil.setTest( true );

			if ( this.renderToScreen ) {

				renderer.setRenderTarget( null );
				this.fsQuad.render( renderer );

			} else {

				renderer.setRenderTarget( readBuffer );
				this.fsQuad.render( renderer );

			} // Restore renderer settings


			renderer.setClearColor( this._oldClearColor, this.oldClearAlpha );
			renderer.autoClear = oldAutoClear;

		}

		getSeperableBlurMaterial( kernelRadius ) {

			return new THREE.ShaderMaterial( {
				defines: {
					'KERNEL_RADIUS': kernelRadius,
					'SIGMA': kernelRadius
				},
				uniforms: {
					'colorTexture': {
						value: null
					},
					'texSize': {
						value: new THREE.Vector2( 0.5, 0.5 )
					},
					'direction': {
						value: new THREE.Vector2( 0.5, 0.5 )
					}
				},
				vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
				fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 texSize;
				uniform vec2 direction;

				float gaussianPdf(in float x, in float sigma) {
					return 0.39894 * exp( -0.5 * x * x/( sigma * sigma))/sigma;
				}
				void main() {
					vec2 invSize = 1.0 / texSize;
					float fSigma = float(SIGMA);
					float weightSum = gaussianPdf(0.0, fSigma);
					vec3 diffuseSum = texture2D( colorTexture, vUv).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianPdf(x, fSigma);
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`
			} );

		}

		getCompositeMaterial( nMips ) {

			return new THREE.ShaderMaterial( {
				defines: {
					'NUM_MIPS': nMips
				},
				uniforms: {
					'blurTexture1': {
						value: null
					},
					'blurTexture2': {
						value: null
					},
					'blurTexture3': {
						value: null
					},
					'blurTexture4': {
						value: null
					},
					'blurTexture5': {
						value: null
					},
					'dirtTexture': {
						value: null
					},
					'bloomStrength': {
						value: 1.0
					},
					'bloomFactors': {
						value: null
					},
					'bloomTintColors': {
						value: null
					},
					'bloomRadius': {
						value: 0.0
					}
				},
				vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
				fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform sampler2D dirtTexture;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`
			} );

		}

	}

	UnrealBloomPass.BlurDirectionX = new THREE.Vector2( 1.0, 0.0 );
	UnrealBloomPass.BlurDirectionY = new THREE.Vector2( 0.0, 1.0 );

	THREE.UnrealBloomPass = UnrealBloomPass;

} )();

/* SUMUD graphics layer: sun shadows for people and vehicles, dust in the air, bloom, colour grade.
   Loaded by every stage; the game calls SFX.render(vmOn) in place of renderer.render.  ?fx=0 turns it off. */
(function(){
const V3=THREE.Vector3,DOWN=new V3(0,-1,0);
const SFX=window.SFX={on:false,ready:false,q:0,shadows:false};
let R,ref,comp,rp,vp,bloom,grade,rays=null,cat=null,catMat,lmTex,sunT,casterT=0,anisoT=0,anisoN=0,t0=performance.now(),DUST=[],dustTex,maxA=4;
const CS=new Set();

function hazeCloudTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  for(let i=0;i<22;i++){const x=34+Math.random()*60,y=40+Math.random()*48,r=18+Math.random()*30,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
  const t=new THREE.CanvasTexture(c);return t;}

const GRADE={uniforms:{tDiffuse:{value:null},uRes:{value:new THREE.Vector2(1,1)},uTime:{value:0},uHz:{value:.5},uSharp:{value:0},uDust:{value:1},uHaze:{value:new THREE.Color(.86,.8,.7)},uCA:{value:0},uLC:{value:new THREE.Vector2()},uLR:{value:1},uLK:{value:0},uSC:{value:new THREE.Vector4(0,0,1,0)},uSS:{value:new THREE.Vector2()},uSup:{value:0},uDn:{value:0},uG:{value:new THREE.Vector4(1.04,.38,1,.6)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uRes,uLC,uSS;uniform float uTime,uHz,uSharp,uDust,uCA,uLR,uLK,uSup,uDn;uniform vec4 uSC,uG;uniform vec3 uHaze;varying vec2 vUv;
  float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.3+n2(p*4.3+9.1)*.15;}
  vec3 toS(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}
  void main(){vec2 px=1./uRes,d=vUv-.5,uv=vUv;
    // full-screen rifle scope (sniper): the glass bends the picture near its rim
    float sR=0.;vec2 sp=vec2(0.);if(uSC.w>0.){sp=(gl_FragCoord.xy-uSC.xy)/uSC.z;sR=length(sp);uv=(uSC.xy+sp*(1.-.06*sR*sR)*uSC.z)/uRes;}
    vec3 c=texture2D(tDiffuse,uv).rgb;
    if(uCA>0.||uSC.w>0.){vec2 o=d*uCA*px*6.+sp*sR*sR*px*3.5*uSC.w;c.r=texture2D(tDiffuse,uv+o).r;c.b=texture2D(tDiffuse,uv-o).b;}
    // looking through a scope: the world around the eyepiece goes soft and a little darker
    float bk=0.;if(uLK>0.){float dl=length(gl_FragCoord.xy-uLC)/uLR;bk=smoothstep(1.04,1.55,dl)*uLK;}
    // under fire or down: the edges of the world smear
    if(uSup>0.||uDn>0.)bk=max(bk,smoothstep(.2,.72,length(d*vec2(uRes.x/uRes.y,1.)))*max(uSup*.7,uDn*.9));
    {if(bk>.01){vec3 b=vec3(0.);float rr=1.5+3.5*bk;for(int i=0;i<8;i++){float a=float(i)*.7854+.39;b+=texture2D(tDiffuse,uv+vec2(cos(a),sin(a))*px*rr).rgb+texture2D(tDiffuse,uv+vec2(cos(a),sin(a))*px*rr*.5).rgb;}c=mix(c,b*.0625,bk);c*=1.-.2*bk;}}
    if(uSharp>0.&&bk<.5){vec3 b=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25;c=max(c+(c-b)*uSharp,0.);}
    c=toS(clamp(c,0.,1.));
    // a low band of drifting dust along the horizon
    float hb=exp(-pow((vUv.y-uHz)*3.4,2.)),nz=fbm(vec2(vUv.x*2.6+uTime*.012,vUv.y*5.-uTime*.003));
    c=mix(c,uHaze,hb*(.01+.05*nz)*uDust*uG.z);
    // grade: dusty saturation, gentle S-curve, cool shadows and warm highlights
    float L=dot(c,vec3(.2126,.7152,.0722));
    c=max(mix(vec3(L),c,uG.x),0.);
    c=mix(c,c*c*(3.-2.*c),uG.y);c=max(c-.01,0.)*1.01;
    c*=mix(vec3(1.),mix(vec3(.92,.98,1.07),vec3(1.05,1.005,.93),smoothstep(.15,.8,L)),uG.w);
    float v=1.-dot(d*vec2(1.,.85),d*vec2(1.,.85))*1.05;c*=mix(1.,clamp(v,0.,1.),.8);
    c+=(h1(vUv*uRes+fract(uTime*7.13)*91.)-.5)*.022;
    if(uSup>0.||uDn>0.){float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(l),min(1.,uSup*.42+uDn*.75));float hb=.6+.4*pow(abs(sin(uTime*2.6)),6.);c=mix(c,c*vec3(1.,.5,.45),uDn*.4*hb);c*=1.-(uSup*.22+uDn*.35)*smoothstep(.25,.85,length(d)*1.45);}
    if(uSC.w>0.){float e=length(sp-uSS);c*=1.-smoothstep(.84,.985,e);c*=1.-.32*smoothstep(.5,1.,sR);c*=vec3(.97,1.,1.03);if(sR>1.)c=vec3(0.);}
    gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};

// god rays: march from each pixel toward the sun through the frame; only open sky (alpha 0, written by the sky dome) shines
const RAYS={uniforms:{tDiffuse:{value:null},uSun:{value:new THREE.Vector2(.5,.5)},uK:{value:0},uN:{value:32},uAsp:{value:1},uDbg:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uK,uN,uAsp,uDbg;varying vec2 vUv;
  void main(){vec4 c0=texture2D(tDiffuse,vUv);if(uDbg>0.){gl_FragColor=vec4(vec3(1.-c0.a),1.);return;}vec2 d=vUv-uSun;vec2 st=d/uN*.88;vec2 p=vUv;float w=1.,ws=0.;vec3 a=vec3(0.);
    for(int i=0;i<40;i++){if(float(i)>=uN)break;p-=st;vec4 s=texture2D(tDiffuse,clamp(p,vec2(.001),vec2(.999)));float b=max(dot(s.rgb,vec3(.2126,.7152,.0722))-.45,0.);a+=s.rgb*(1.-s.a)*b*w;ws+=w;w*=.958;}
    a/=ws;float L=length(d*vec2(uAsp,1.));
    gl_FragColor=vec4(c0.rgb+a*vec3(1.,.86,.64)*uK*exp(-L*1.5),c0.a);}`};
const RAYN={ultra:36,sedang:18,ringan:0};
SFX.tier=q=>{SFX.tq=q;if(!grade)return;rays.uniforms.uN.value=RAYN[q]||0;if(bloom)bloom.enabled=q!=='ringan'&&SFX.level!=='lite';};
const _sp=new V3(),_cd=new V3();
function sunRays(){const cam=ref.cam,u=rays.uniforms;if(!u.uN.value){rays.enabled=false;return;}cam.getWorldDirection(_cd);const f=_cd.dot(ref.SUN_DIR);
  _sp.copy(cam.position).addScaledVector(ref.SUN_DIR,600).project(cam);const e=Math.max(Math.abs(_sp.x),Math.abs(_sp.y));
  const k=f<.05?0:Math.min(1,(f-.05)/.3)*(1-Math.min(1,Math.max(0,(e-1.05)/.8)));u.uK.value=k*(SFX.rayGain||2.0);u.uSun.value.set(_sp.x*.5+.5,_sp.y*.5+.5);rays.enabled=k>.01;}
function lsTex(L){const t=new THREE.DataTexture(new Uint8Array(L.data),L.width,L.height,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}

// a sheet draped over the ground that only shows the sun shadows of moving things, and only where the sun reaches
function buildCatcher(){const r=ref,X0=-190,Z0=-125,W=380,D=250,st=r.isTouch?2.5:2,nx=Math.round(W/st)+1,nz=Math.round(D/st)+1;
  const pos=new Float32Array(nx*nz*3),idx=[];let row=0;
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;idx.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
  const nrm=new Float32Array(nx*nz*3);for(let i=1;i<nrm.length;i+=3)nrm[i]=1;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nrm,3));g.setIndex(idx);
  catMat=new THREE.ShadowMaterial({color:new THREE.Color(.03,.045,.08),opacity:r.isTouch?.5:.58,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  catMat.onBeforeCompile=sh=>{sh.uniforms.lmS={value:lmTex};
    sh.vertexShader='varying vec2 vLs;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 cw_=modelMatrix*vec4(transformed,1.0);vLs=vec2((cw_.x+190.0)/380.0,(cw_.z+125.0)/250.0);');
    sh.fragmentShader='uniform sampler2D lmS;varying vec2 vLs;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );','float sl_=clamp(texture2D(lmS,vLs).r*2.0/1.67,0.,1.);gl_FragColor=vec4(color,opacity*smoothstep(.36,.78,sl_)*(1.0-getShadowMask()));');};
  cat=new THREE.Mesh(g,catMat);SFX.cat=cat;cat.receiveShadow=true;cat.frustumCulled=false;cat.renderOrder=2;cat.visible=false;r.scene.add(cat);
  const P=new V3();
  // drape a few rows each frame so the start is not held up
  cat.build=()=>{if(row>=nz)return true;const e=Math.min(nz,row+(r.isTouch?14:30));for(;row<e;row++)for(let i=0;i<nx;i++){const x=X0+i*st,z=Z0+row*st,top=r.navB(x,z)?1.25:24;P.set(x,top,z);const h=r.cast(P,DOWN,top+3);const k=(row*nx+i)*3;pos[k]=x;pos[k+1]=(h?Math.max(-.05,h.point.y):0)+.025;pos[k+2]=z;}
    if(row>=nz){g.attributes.position.needsUpdate=true;g.computeBoundingSphere();cat.visible=true;return true;}return false;};}

function makeDust(){const r=ref,n=r.isTouch?12:26;dustTex=hazeCloudTex();
  for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:dustTex,color:new THREE.Color(1.0,.93,.8),transparent:true,depthWrite:false,opacity:0,fog:true});const s=new THREE.Sprite(m);s.renderOrder=3;r.scene.add(s);
    DUST.push({s,a:Math.random()*6.28,d:0,y:0,sz:0,o:0,life:0,t:0});}
  for(const p of DUST)spawnDust(p,true);}
function spawnDust(p,first){const P=ref.cam.position;p.a=Math.random()*6.28;p.d=(first?18:55)+Math.random()*60;p.x=P.x+Math.cos(p.a)*p.d;p.z=P.z+Math.sin(p.a)*p.d;p.y=1.5+Math.random()*7;p.sz=22+Math.random()*30;p.life=18+Math.random()*22;p.t=first?Math.random()*p.life:0;p.o=.1+Math.random()*.1;p.s.scale.set(p.sz,p.sz*.55,1);}
function stepDust(dt){const P=ref.cam.position,wx=.9,wz=.35;for(const p of DUST){p.t+=dt;p.x+=wx*dt;p.z+=wz*dt;const dd=Math.hypot(p.x-P.x,p.z-P.z);
    if(p.t>p.life||dd>130)spawnDust(p,false);const k=Math.min(1,p.t/4,(p.life-p.t)/4),near=Math.min(1,Math.max(0,(Math.hypot(dd,p.y-P.y)-p.sz*.6)/18));p.s.material.opacity=p.o*Math.max(0,k)*near;p.s.position.set(p.x,p.y,p.z);}}

function anisoSweep(){const a=SFX.q>1?Math.min(window.__an||16,maxA):Math.min(4,maxA),seen=new Set();
  ref.scene.traverse(o=>{if(!o.material)return;for(const m of Array.isArray(o.material)?o.material:[o.material])for(const k of['map','normalMap','alphaMap','lightMap']){const t=m[k];if(!t||seen.has(t)||!t.isTexture)continue;seen.add(t);if(t.anisotropy<a&&t.minFilter!==THREE.NearestFilter){t.anisotropy=a;if(t.image)t.needsUpdate=true;}}});}

function casterSweep(){const P=shadowCentre(),rng=SFX.q>1?42:28,roots=ref.casters();CS.clear();
  for(const g of roots){if(!g||!g.parent)continue;const p=g.position;if(Math.hypot(p.x-P.x,p.z-P.z)>rng||p.y>1.6)continue;g.traverse(m=>{if(m.isMesh&&m.visible!==false)CS.add(m);});}
  ref.scene.traverse(m=>{if(m.isMesh||m.isInstancedMesh){const w=CS.has(m);if(m.castShadow!==w)m.castShadow=w;}});}

// where the shadows are needed: just ahead of the player, or where a far camera (drone, scope, gunner) is looking
const SC=new V3(),_f=new V3();function shadowCentre(){const P=ref.P,cam=ref.cam,cp=cam.position;cam.getWorldDirection(_f);
  const far=Math.hypot(cp.x-P.x,cp.z-P.z)>14||cp.y-P.y>6||cam.fov<36;
  if(far){let t=_f.y<-.02?(cp.y-.0)/-_f.y:60;t=Math.min(t,cam.fov<36?260:80);SC.set(cp.x+_f.x*t,0,cp.z+_f.z*t);}
  else{const l=Math.hypot(_f.x,_f.z)||1;SC.set(P.x+_f.x/l*12,0,P.z+_f.z/l*12);}return SC;}
function followSun(){const P=shadowCentre(),sun=ref.sun,S=sun.shadow.camera.right,tx=2*S/sun.shadow.mapSize.x,f=ref.SUN_DIR.clone().negate(),rt=new V3().crossVectors(f,new V3(0,1,0)).normalize(),up=new V3().crossVectors(rt,f);
  const c=new V3(P.x,0,P.z),a=Math.round(c.dot(rt)/tx)*tx,b=Math.round(c.dot(up)/tx)*tx,z=c.dot(f);c.copy(rt).multiplyScalar(a).addScaledVector(up,b).addScaledVector(f,z);
  sun.target.position.copy(c);sun.target.updateMatrixWorld();sun.position.copy(c).addScaledVector(ref.SUN_DIR,110);}

// scope hooks: lens (x,y,r in drawing-buffer pixels, k 0..1) blurs what is outside it; scope() draws a full-screen sniper tube
SFX.lens=(x,y,r,k)=>{if(!grade||!SFX.on)return;const u=grade.uniforms;u.uLC.value.set(x,y);u.uLR.value=Math.max(1,r);u.uLK.value=k;};
SFX.scope=(on,x,y,r,sx,sy)=>{if(!grade||!SFX.on)return false;const u=grade.uniforms;u.uSC.value.set(x,y,Math.max(1,r),on?1:0);u.uSS.value.set(sx||0,sy||0);return true;};
SFX.state=(sup,dn)=>{if(!grade||!SFX.on)return false;const u=grade.uniforms;u.uSup.value=sup;u.uDn.value=dn;return true;};
SFX.sunAt=(x,z)=>{const L=ref.LMS();const u=Math.max(0,Math.min(379,Math.round(x+190))),v=Math.max(0,Math.min(249,Math.round(z+125)));return L.data[(v*380+u)*4]/255*2/1.67;};
SFX.init=function(r){ref=r;SFX.ref=r;R=r.renderer;SFX.ready=true;const q=/[?&#]fx=0/.test(location.href)?0:(r.isTouch?1:2);SFX.q=q;if(!q)return;
  maxA=R.capabilities.getMaxAnisotropy();const gl2=R.capabilities.isWebGL2;
  // sun shadows
  lmTex=lsTex(r.LMS());/* hp */R.shadowMap.enabled=!window.HP;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=true;
  const sun=r.sun,S=q>1?34:24,sc=sun.shadow.camera;sun.castShadow=!window.HP;sc.left=-S;sc.right=S;sc.top=S;sc.bottom=-S;sc.near=2;sc.far=240;sc.updateProjectionMatrix();
  sun.shadow.mapSize.set(q>1?2048:1024,q>1?2048:1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;if(!sun.target.parent)r.scene.add(sun.target);
  if(!window.HP){buildCatcher();SFX.shadows=true;}
  makeDust();
  // post: msaa scene buffer → (viewmodel) → bloom → grade to screen
  const pr=R.getPixelRatio(),w=innerWidth,h=innerHeight,par={format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:true};
  const rt=gl2?new THREE.WebGLMultisampleRenderTarget(w*pr,h*pr,par):new THREE.WebGLRenderTarget(w*pr,h*pr,par);if(gl2)rt.samples=q>1?4:2;
  comp=new THREE.EffectComposer(R,rt);comp.setPixelRatio(pr);comp.setSize(w,h);
  rp=new THREE.RenderPass(r.scene,r.cam);comp.addPass(rp);
  vp=new THREE.RenderPass(r.vmScene,r.vmCam);vp.clear=false;vp.clearDepth=true;comp.addPass(vp);
  rays=new THREE.ShaderPass(RAYS);SFX.rays=rays;rays.enabled=false;rays.uniforms.uAsp.value=w/h;comp.addPass(rays);
  if(q>1){bloom=new THREE.UnrealBloomPass(new THREE.Vector2(w,h),.32,.6,.84);comp.addPass(bloom);}
  grade=new THREE.ShaderPass(GRADE);{const M=window.MOOD;if(M){grade.uniforms.uG.value.set(...M.g);grade.uniforms.uHaze.value.setRGB(...M.hz.map(v=>v/255));}}grade.uniforms.uSharp.value=q>1?.14:.08;grade.uniforms.uCA.value=q>1?.35:0;grade.uniforms.uRes.value.set(w*pr,h*pr);comp.addPass(grade);
  addEventListener('resize',()=>{const p=R.getPixelRatio();comp.setPixelRatio(p);comp.setSize(innerWidth,innerHeight);grade.uniforms.uRes.value.set(innerWidth*p,innerHeight*p);rays.uniforms.uAsp.value=innerWidth/innerHeight;});
  const vg=document.getElementById('vig');if(vg)vg.style.display='none';
  anisoSweep();casterSweep();SFX.on=true;SFX.tier(r.gfxq?r.gfxq():(SFX.tq||'ultra'));};

// if the machine cannot keep up, step down: first the costly extras, then the whole layer
let pfT=0,pfN=0,pfW=0,pfS=0;
function perf(dt){if(pfS>1||!cat||!cat.visible||window.__fxkeep||/[?&#]fx=2/.test(location.href))return;if(pfW<2.5){pfW+=dt;return;}pfT+=dt;pfN++;if(pfT<4)return;const ms=pfT/pfN*1000;pfT=pfN=0;
  if(pfS===0){pfS=1;if(ms>30)lite();}else{pfS=2;if(ms>42)off();}SFX.ms=ms;}
function lite(){SFX.level='lite';if(bloom)bloom.enabled=false;grade.uniforms.uCA.value=0;grade.uniforms.uSharp.value=.06;const sun=ref.sun;if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}DUST.forEach((p,i)=>{if(i%2)p.s.visible=false;});}
function off(){SFX.level='off';SFX.on=false;SFX.shadows=false;R.shadowMap.enabled=false;ref.sun.castShadow=false;if(cat)cat.visible=false;DUST.forEach(p=>p.s.visible=false);const vg=document.getElementById('vig');if(vg)vg.style.display='';ref.scene.traverse(m=>{if(m.material){for(const x of Array.isArray(m.material)?m.material:[m.material])x.needsUpdate=true;}});}
SFX.render=function(vmOn){const r=ref;if(!SFX.on){r.renderer.render(r.scene,r.cam);if(vmOn){R.autoClear=false;R.clearDepth();R.render(r.vmScene,r.vmCam);R.autoClear=true;}return;}
  const now=performance.now(),dt=Math.min(.05,(now-t0)/1000);t0=now;
  if(cat&&!cat.visible)cat.build();
  if(!window.HP){casterT-=dt;if(casterT<=0){casterT=.5;casterSweep();}}
  if(anisoN<6){anisoT-=dt;if(anisoT<=0){anisoT=2.5;anisoN++;anisoSweep();}}
  perf(dt);if(!SFX.on){SFX.render(vmOn);return;}if(!window.HP)followSun();stepDust(dt);
  const cam=r.cam,u=grade.uniforms;u.uTime.value=now/1000;u.uHz.value=.5-Math.tan(cam.rotation.x)/(2*Math.tan(cam.fov*Math.PI/360));u.uDust.value=r.dust?r.dust():1;
  vp.enabled=!!vmOn;sunRays();comp.render(dt);};
})();
