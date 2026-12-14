from common import *
# PHY121 Laboratory Physics: Mechanics — lab companion (CR-08, 14 Dec 2026). Every answer is recomputed independently with SymPy, with units.
from sympy.physics.units import meter as m_, second as sec, kilogram as kg, newton as N_, joule as J_, millimeter as mm_, centimeter as cm_, gram as g_, pascal as Pa_
Cc = 'PHY121'
P = []
g = Rational(981, 100)*m_/sec**2
def add(id, topic, title, q, answer, unit, si, hints, solution, check, tol=1e-3, fmt=None):
    d = dict(id=f'{Cc}-{id:02d}', course=Cc, topic=topic, title=title, q=q, answer=answer, unit=unit, si=si, hints=hints, solution=solution, check=check, tol=tol)
    if fmt: d['format'] = fmt
    P.append(d)
D = lambda a: nsimplify(a, rational=True)
T = ['Errors and uncertainties', 'Parallelogram law of forces', 'Conservation of mechanical energy', 'Measuring g without a pendulum', 'Conservation of angular momentum', 'Moment of inertia', 'Coefficient of viscosity']
ms, ms2 = m_/sec, m_/sec**2
def report(v, s):
    """Lab rounding rule used by K-Lab: uncertainty to 1 significant figure (2 if it starts with 1), value to the same decimal place."""
    import math
    e = math.floor(math.log10(s)); lead = int(s / 10**e); sf = 2 if lead == 1 else 1; dec = -(e - sf + 1)
    return round(v, dec), round(s, dec)

# ---------------- Errors and uncertainties
R1 = [D('2.31'), D('2.35'), D('2.29'), D('2.33'), D('2.32')]
add(1, T[0], 'Mean and standard error', r'Five readings of a wire’s diameter with a screw gauge are $2.31$, $2.35$, $2.29$, $2.33$ and $2.32\ \mathrm{mm}$. Find the mean and the standard error of the mean.', '2.32, 0.01', 'mm', mm_,
    [r'Mean $\bar x=\frac1n\sum x_i$.', r'Standard deviation $s=\sqrt{\dfrac{\sum(x_i-\bar x)^2}{n-1}}$ (note $n-1$).', r'Standard error $=s/\sqrt n$: how well you know the mean, not how much single readings scatter.'],
    [r'$\bar x=11.60/5=2.32\ \mathrm{mm}$.', r'Deviations: $-0.01,\ 0.03,\ -0.03,\ 0.01,\ 0$; squares sum to $0.0020$. $s=\sqrt{0.0020/4}=0.0224\ \mathrm{mm}$.', r'Standard error $=0.0224/\sqrt5=0.01\ \mathrm{mm}$. Report $d=2.32\pm0.01\ \mathrm{mm}$.'],
    lambda: [sum(R1)/5*mm_, sqrt(sum((v - sum(R1)/5)**2 for v in R1)/4)/sqrt(5)*mm_], fmt='two numbers separated by commas')
add(2, T[0], 'Reading a vernier calliper', r'A vernier calliper has least count $0.01\ \mathrm{cm}$. The main scale reads $2.4\ \mathrm{cm}$ and the 7th vernier division lines up with a main-scale mark. With the jaws closed, the zero of the vernier is $3$ divisions to the right of the main-scale zero (zero error $+0.03\ \mathrm{cm}$). What is the corrected length?', '2.44', 'cm', cm_,
    [r'Observed reading = main scale + (coinciding division × least count).', r'$2.4+7\times0.01=2.47\ \mathrm{cm}$.', r'Corrected = observed − zero error (a positive zero error is subtracted).'],
    [r'Observed: $2.4+7(0.01)=2.47\ \mathrm{cm}$.', r'Corrected: $2.47-(+0.03)=2.44\ \mathrm{cm}$. A positive zero error means the calliper reads too much, so we subtract it.'],
    lambda: (D('2.4') + 7*D('0.01') - D('0.03'))*cm_)
add(3, T[0], 'Reading a screw gauge', r'A screw gauge has pitch $0.5\ \mathrm{mm}$ and $50$ divisions on the thimble. The main scale shows $3.5\ \mathrm{mm}$ and the thimble reads $27$. With the jaws closed, the thimble zero is $2$ divisions below the reference line (zero error $-0.02\ \mathrm{mm}$). What is the corrected reading?', '3.79', 'mm', mm_,
    [r'Least count = pitch ÷ number of divisions.', r'$0.5/50=0.01\ \mathrm{mm}$, so the thimble adds $27\times0.01\ \mathrm{mm}$.', r'Corrected = observed − zero error; subtracting a negative error adds it.'],
    [r'Least count $=0.5/50=0.01\ \mathrm{mm}$. Observed $=3.5+27(0.01)=3.77\ \mathrm{mm}$.', r'Corrected $=3.77-(-0.02)=3.79\ \mathrm{mm}$.'],
    lambda: (D('3.5') + 27*D('0.5')/50 + D('0.02'))*mm_)
m4, d4, h4 = D('45.0'), D('2.00'), D('5.00'); sm, sd, sh = D('0.1'), D('0.01'), D('0.02')
rho4 = m4/(pi*(d4/2)**2*h4)
add(4, T[0], 'Combining uncertainties: density of a cylinder', r'A metal cylinder has mass $m=45.0\pm0.1\ \mathrm g$, diameter $d=2.00\pm0.01\ \mathrm{cm}$ and height $h=5.00\pm0.02\ \mathrm{cm}$. Find its density $\rho=\dfrac{4m}{\pi d^2h}$ and the uncertainty in $\rho$. (Check it in the Lab’s Uncertainty calculator.)', '2.865, 0.0315', 'g/cm³', g_/cm_**3,
    [r'For a product of powers, fractional uncertainties add in quadrature, each multiplied by its power.', r'$\dfrac{\sigma_\rho}{\rho}=\sqrt{\left(\dfrac{\sigma_m}{m}\right)^2+\left(2\dfrac{\sigma_d}{d}\right)^2+\left(\dfrac{\sigma_h}{h}\right)^2}$.', r'The diameter term is doubled because $d$ is squared: it dominates here.'],
    [r'$\rho=\dfrac{4(45.0)}{\pi(2.00)^2(5.00)}=2.865\ \mathrm{g/cm^3}$.', r'Fractional uncertainty: $\sqrt{(0.0022)^2+(0.0100)^2+(0.0040)^2}=0.0110$.', r'$\sigma_\rho=0.0110\times2.865=0.0315\ \mathrm{g/cm^3}$. Report $\rho=2.87\pm0.03\ \mathrm{g/cm^3}$. To improve it, measure the diameter more precisely.'],
    lambda: [rho4*g_/cm_**3, rho4*sqrt((sm/m4)**2 + (2*sd/d4)**2 + (sh/h4)**2)*g_/cm_**3], fmt='two numbers separated by commas')
m6, v6, s6m, s6v = D('0.500'), D('4.00'), D('0.005'), D('0.08')
add(5, T[0], 'Powers double the error', r'A trolley of mass $m=0.500\pm0.005\ \mathrm{kg}$ moves at $v=4.00\pm0.08\ \mathrm{m/s}$. Find its kinetic energy $E=\tfrac12mv^2$ and the uncertainty in $E$.', '4, 0.165', 'J', J_,
    [r'Find the percentage uncertainty in $m$ and in $v$ first.', r'$m$: $1\%$; $v$: $2\%$. Because $v$ is squared, it contributes $2\times2\%=4\%$.', r'Combine in quadrature: $\sqrt{1^2+4^2}\,\%$.'],
    [r'$E=\tfrac12(0.500)(4.00)^2=4.00\ \mathrm J$.', r'$\dfrac{\sigma_E}{E}=\sqrt{(1\%)^2+(2\times2\%)^2}=\sqrt{17}\,\%=4.12\%$.', r'$\sigma_E=0.0412\times4.00=0.165\ \mathrm J$. Report $E=4.00\pm0.16\ \mathrm J$ (2 significant figures because the uncertainty starts with 1).'],
    lambda: [m6*v6**2/2*J_, m6*v6**2/2*sqrt((s6m/m6)**2 + (2*s6v/v6)**2)*J_], fmt='two numbers separated by commas')
add(6, T[0], 'Reporting a result', r'Your calculation gives the speed of sound as $343.67\ \mathrm{m/s}$ with an uncertainty of $2.84\ \mathrm{m/s}$. Round both correctly for your report (uncertainty to 1 significant figure, or 2 if it starts with 1; value to the same decimal place).', '344, 3', 'm/s', ms,
    [r'Round the uncertainty first.', r'$2.84\to3$ (one significant figure, it does not start with 1).', r'Now round the value to the same place: the units digit.'],
    [r'Uncertainty: $2.84\ \mathrm{m/s}\to3\ \mathrm{m/s}$.', r'Value to the units digit: $343.67\to344\ \mathrm{m/s}$.', r'Report $v=344\pm3\ \mathrm{m/s}$. Writing $343.67\pm2.84$ claims a precision you do not have.'],
    lambda: [v*ms for v in report(343.67, 2.84)], fmt='two numbers separated by commas')

# ---------------- Parallelogram law
add(7, T[1], 'Resultant of two forces', r'Two forces of $3.0\ \mathrm N$ and $4.0\ \mathrm N$ act at a point with an angle of $60^\circ$ between them. Find the magnitude of the resultant.', '6.083', 'N', N_,
    [r'Parallelogram law: $R^2=P^2+Q^2+2PQ\cos\theta$.', r'$\cos60^\circ=0.5$.', r'$R=\sqrt{9+16+12}$.'],
    [r'$R=\sqrt{3.0^2+4.0^2+2(3.0)(4.0)\cos60^\circ}=\sqrt{37}=6.083\ \mathrm N$.', r'Its direction makes $\alpha=\tan^{-1}\dfrac{Q\sin\theta}{P+Q\cos\theta}=34.7^\circ$ with the $3.0\ \mathrm N$ force.'],
    lambda: sqrt(9 + 16 + 2*12*cos(pi/3))*N_)
add(8, T[1], 'Testing the law on a force table', r'In your experiment, masses of $0.30\ \mathrm{kg}$ and $0.40\ \mathrm{kg}$ hang from strings at $90^\circ$ to each other. A third mass of $0.49\ \mathrm{kg}$ hung on the opposite side balances them. By what percentage does the measured balancing force differ from the parallelogram-law prediction?', '2', '%', 1,
    [r'The balancing force equals the resultant of the other two (in the opposite direction).', r'At $90^\circ$: $R=\sqrt{(0.30g)^2+(0.40g)^2}=0.50g$.', r'% difference $=\dfrac{|\text{measured}-\text{predicted}|}{\text{predicted}}\times100$. $g$ cancels.'],
    [r'Predicted: $R=g\sqrt{0.30^2+0.40^2}=0.50g$, i.e. a $0.50\ \mathrm{kg}$ mass.', r'Difference: $\dfrac{0.50-0.49}{0.50}\times100=2\%$. Compare this with your uncertainty: pulley friction and reading the angles are the usual suspects.'],
    lambda: (D('0.50') - D('0.49'))/D('0.50')*100)

# ---------------- Conservation of mechanical energy
add(9, T[2], 'Where did the energy go?', r'A $0.80\ \mathrm{kg}$ trolley is released from rest at a height of $0.50\ \mathrm m$ on a ramp. At the bottom its speed is measured as $2.9\ \mathrm{m/s}$. How much mechanical energy was lost?', '0.5598', 'J', J_,
    [r'Energy at the top: $mgh$. Energy at the bottom: $\tfrac12mv^2$.', r'$mgh=0.80(9.81)(0.50)=3.924\ \mathrm J$.', r'Loss = top − bottom.'],
    [r'$mgh=3.924\ \mathrm J$; $\tfrac12mv^2=\tfrac12(0.80)(2.9)^2=3.364\ \mathrm J$.', r'Loss $=0.560\ \mathrm J$ ($14\%$), mostly to friction and air. If your loss is within your uncertainty, energy is conserved to your precision.'],
    lambda: D('0.80')*kg*g*D('0.50')*m_ - D('0.80')*kg*(D('2.9')*ms)**2/2)
add(10, T[2], 'A rolling ball is slower', r'A solid ball rolls without slipping from rest down a ramp of vertical height $0.50\ \mathrm m$. Predict its speed at the bottom. (For a solid sphere $I=\tfrac25mr^2$.)', '2.647', 'm/s', ms,
    [r'Some energy goes into spinning: $mgh=\tfrac12mv^2+\tfrac12I\omega^2$ with $\omega=v/r$.', r'$\tfrac12I\omega^2=\tfrac15mv^2$, so $mgh=\tfrac{7}{10}mv^2$.', r'$v=\sqrt{10gh/7}$; mass and radius cancel.'],
    [r'$gh=\tfrac{7}{10}v^2\Rightarrow v=\sqrt{\dfrac{10(9.81)(0.50)}{7}}=2.647\ \mathrm{m/s}$.', r'A sliding block would reach $\sqrt{2gh}=3.13\ \mathrm{m/s}$. Forgetting the rotation looks like a $29\%$ energy “loss” in the lab.'],
    lambda: sqrt(10*g*D('0.50')*m_/7))

# ---------------- g without a pendulum
add(11, T[3], 'Free fall timed with light gates', r'A ball dropped from rest takes $0.4520\ \mathrm s$ to fall $1.000\ \mathrm m$ (timed electronically). Find $g$. With several heights, a graph of $h$ against $t^2$ in the Lab’s Fit lab gives $g$ as twice the slope.', '9.789', 'm/s²', ms2,
    [r'From rest: $h=\tfrac12gt^2$.', r'$g=2h/t^2$.', r'$t^2=0.2043\ \mathrm{s^2}$.'],
    [r'$g=\dfrac{2h}{t^2}=\dfrac{2(1.000)}{(0.4520)^2}=9.789\ \mathrm{m/s^2}$.', r'Plotting $h$ against $t^2$ for several heights gives a straight line of slope $g/2$; a non-zero intercept reveals a timing delay.'],
    lambda: 2*D('1.000')*m_/(D('0.4520')*sec)**2)
add(12, T[3], 'g from a rolling ball', r'A solid ball rolls from rest down a straight incline at $10.0^\circ$. Its acceleration, from distance–time measurements, is $1.21\ \mathrm{m/s^2}$. Find $g$. (For rolling without slipping, $a=\tfrac57g\sin\theta$.)', '9.755', 'm/s²', ms2,
    [r'Rearrange $a=\tfrac57g\sin\theta$ for $g$.', r'$g=\dfrac{7a}{5\sin\theta}$.', r'$\sin10^\circ=0.1736$.'],
    [r'$g=\dfrac{7(1.21)}{5\sin10.0^\circ}=\dfrac{8.47}{0.8682}=9.755\ \mathrm{m/s^2}$.', r'Using $a=g\sin\theta$ (forgetting rotation) would give $6.97\ \mathrm{m/s^2}$, a large error.'],
    lambda: 7*D('1.21')*ms2/(5*sin(pi/18)))
add(13, T[3], 'Atwood machine', r'Masses of $0.210\ \mathrm{kg}$ and $0.190\ \mathrm{kg}$ hang over a light, frictionless pulley. The system accelerates at $0.490\ \mathrm{m/s^2}$. Find $g$.', '9.8', 'm/s²', ms2,
    [r'Treat both masses together: the net force is the weight difference.', r'$a=\dfrac{(m_1-m_2)g}{m_1+m_2}$.', r'$g=a\dfrac{m_1+m_2}{m_1-m_2}$.'],
    [r'$g=0.490\times\dfrac{0.400}{0.020}=9.80\ \mathrm{m/s^2}$.', r'Small mass differences give small accelerations that are easy to time, which is the point of the method. Pulley friction makes $g$ come out low.'],
    lambda: D('0.490')*ms2*D('0.400')/D('0.020'))

# ---------------- Angular momentum
add(14, T[4], 'Dropping a ring on a turntable', r'A turntable with moment of inertia $0.0200\ \mathrm{kg\,m^2}$ spins freely at $6.00\ \mathrm{rad/s}$. A ring with moment of inertia $0.0100\ \mathrm{kg\,m^2}$ is dropped gently onto it, centred on the axis. Find the new angular speed.', '4', 'rad/s', 1/sec,
    [r'No external torque about the axis, so $L=I\omega$ is conserved.', r'$I_1\omega_1=(I_1+I_2)\omega_2$.', r'$\omega_2=\dfrac{0.0200\times6.00}{0.0300}$.'],
    [r'$\omega_2=\dfrac{I_1\omega_1}{I_1+I_2}=\dfrac{0.120}{0.0300}=4.00\ \mathrm{rad/s}$.'],
    lambda: D('0.0200')*6/D('0.0300')/sec)
add(15, T[4], 'Energy is not conserved here', r'For the turntable and ring above ($0.0200\ \mathrm{kg\,m^2}$ at $6.00\ \mathrm{rad/s}$, then $0.0300\ \mathrm{kg\,m^2}$ at $4.00\ \mathrm{rad/s}$), how much rotational kinetic energy is lost?', '0.12', 'J', J_,
    [r'$E=\tfrac12I\omega^2$ before and after.', r'Before: $\tfrac12(0.0200)(36)$. After: $\tfrac12(0.0300)(16)$.', r'The ring slips before it grips: friction turns energy into heat.'],
    [r'Before: $0.360\ \mathrm J$; after: $0.240\ \mathrm J$. Lost: $0.120\ \mathrm J$ (one third).', r'Angular momentum is conserved but kinetic energy is not, just like a perfectly inelastic collision.'],
    lambda: (D('0.0200')*36/2 - D('0.0300')*16/2)*J_)

# ---------------- Moment of inertia
add(16, T[5], 'Flywheel method', r'A $0.100\ \mathrm{kg}$ mass hangs from a string wound round a flywheel axle of radius $0.0200\ \mathrm m$. Released from rest, it falls $1.00\ \mathrm m$ in $4.00\ \mathrm s$. Ignoring friction, find the flywheel’s moment of inertia.', '3.099e-3', 'kg·m²', kg*m_**2,
    [r'Find the acceleration from $h=\tfrac12at^2$.', r'Tension $T=m(g-a)$; torque $Tr=I\alpha$ with $\alpha=a/r$.', r'Combine: $I=mr^2\left(\dfrac{gt^2}{2h}-1\right)$.'],
    [r'$a=2h/t^2=0.125\ \mathrm{m/s^2}$; $T=0.100(9.81-0.125)=0.9685\ \mathrm N$.', r'$I=\dfrac{Tr}{a/r}=\dfrac{0.9685(0.0200)^2}{0.125}=3.099\times10^{-3}\ \mathrm{kg\,m^2}$.', r'In practice, measure the friction by letting the flywheel run down after the mass detaches.'],
    lambda: D('0.100')*kg*(D('0.0200')*m_)**2*(g*(4*sec)**2/(2*m_) - 1))
add(17, T[5], 'Moment of inertia from rolling', r'A cylinder of mass $0.50\ \mathrm{kg}$ and radius $0.040\ \mathrm m$ rolls from rest down a ramp of height $0.30\ \mathrm m$ and reaches $1.98\ \mathrm{m/s}$. Find its moment of inertia and compare with $\tfrac12mr^2$ for a solid cylinder.', '4.011e-4', 'kg·m²', kg*m_**2,
    [r'$mgh=\tfrac12mv^2+\tfrac12I(v/r)^2$.', r'Solve for $I$: $I=mr^2\left(\dfrac{2gh}{v^2}-1\right)$.', r'$2gh=5.886\ \mathrm{m^2/s^2}$ and $v^2=3.920\ \mathrm{m^2/s^2}$.'],
    [r'$I=0.50(0.040)^2\left(\dfrac{5.886}{3.920}-1\right)=8.0\times10^{-4}(0.5014)=4.011\times10^{-4}\ \mathrm{kg\,m^2}$.', r'$\tfrac12mr^2=4.00\times10^{-4}\ \mathrm{kg\,m^2}$: agreement to $0.3\%$, so it behaves as a uniform solid cylinder.'],
    lambda: D('0.50')*kg*(D('0.040')*m_)**2*(2*g*D('0.30')*m_/(D('1.98')*ms)**2 - 1))
add(18, T[5], 'Parallel-axis theorem', r'A uniform disc of mass $0.40\ \mathrm{kg}$ and radius $0.10\ \mathrm m$ is made to rotate about an axis through a point on its rim, perpendicular to the disc. Find its moment of inertia about that axis.', '0.006', 'kg·m²', kg*m_**2,
    [r'About its centre: $I_{cm}=\tfrac12MR^2$.', r'Parallel-axis theorem: $I=I_{cm}+Md^2$.', r'Here $d=R$.'],
    [r'$I=\tfrac12MR^2+MR^2=\tfrac32(0.40)(0.10)^2=6.0\times10^{-3}\ \mathrm{kg\,m^2}$.', r'The same method works for irregular objects: find $I$ about a convenient axis, then shift it with $Md^2$.'],
    lambda: Rational(3, 2)*D('0.40')*kg*(D('0.10')*m_)**2)

# ---------------- Viscosity
add(19, T[6], 'Falling-ball (Stokes) method', r'A steel ball of radius $1.00\ \mathrm{mm}$ (density $7800\ \mathrm{kg/m^3}$) falls through an oil of density $1260\ \mathrm{kg/m^3}$ and reaches a terminal velocity of $0.0140\ \mathrm{m/s}$. Find the coefficient of viscosity of the oil.', '1.018', 'Pa·s', Pa_*sec,
    [r'At terminal velocity: weight = buoyancy + Stokes drag $6\pi\eta rv$.', r'$\tfrac43\pi r^3(\rho_s-\rho_f)g=6\pi\eta rv$.', r'$\eta=\dfrac{2r^2(\rho_s-\rho_f)g}{9v}$.'],
    [r'$\eta=\dfrac{2(1.00\times10^{-3})^2(7800-1260)(9.81)}{9(0.0140)}=\dfrac{0.1283}{0.126}=1.018\ \mathrm{Pa\,s}$.', r'Time the ball only after it has reached a steady speed, and keep it away from the walls of the tube.'],
    lambda: 2*(D('1.00e-3')*m_)**2*(7800 - 1260)*kg/m_**3*g/(9*D('0.0140')*ms))
add(20, T[6], 'Flow through a narrow tube (Poiseuille)', r'Water flows through a capillary tube of radius $0.50\ \mathrm{mm}$ and length $0.200\ \mathrm m$ under a pressure difference of $1000\ \mathrm{Pa}$. The measured flow rate is $1.23\times10^{-7}\ \mathrm{m^3/s}$. Find the viscosity of water.', '9.977e-4', 'Pa·s', Pa_*sec,
    [r'Poiseuille: $Q=\dfrac{\pi\,\Delta p\,r^4}{8\eta L}$.', r'Rearrange: $\eta=\dfrac{\pi\,\Delta p\,r^4}{8QL}$.', r'$r^4=(5.0\times10^{-4})^4=6.25\times10^{-14}\ \mathrm{m^4}$.'],
    [r'$\eta=\dfrac{\pi(1000)(6.25\times10^{-14})}{8(1.23\times10^{-7})(0.200)}=9.977\times10^{-4}\ \mathrm{Pa\,s}$, close to the textbook $1.0\times10^{-3}\ \mathrm{Pa\,s}$ at $20^\circ\mathrm C$.', r'Because $r$ enters as $r^4$, a $1\%$ error in the radius gives a $4\%$ error in $\eta$.'],
    lambda: pi*1000*Pa_*(D('0.50e-3')*m_)**4/(8*D('1.23e-7')*m_**3/sec*D('0.200')*m_))

if __name__ == '__main__':
    import sys; sys.exit(verify(P, '../src/data/phy121.json'))
