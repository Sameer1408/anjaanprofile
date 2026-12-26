import sys

def solve(reference_day, experiments, lab_profiles, trial_observations, calibration_logs, peer_validation_studies):
    # 1. Store Lab Profiles for fast lookup
    lab_info = {}
    for lab in lab_profiles:
        lab_id, lab_name, cert_level, rel_score = lab
        lab_info[lab_id] = {
            'cert_lvl': cert_level,
            'rel_score': rel_score
        }
        
    # 2. Store Experiments for fast lookup and validation checks
    exp_info = {}
    for exp in experiments:
        exp_id, exp_name, lab_id, res_area, start_day, exp_effect, idx = exp
        exp_info[exp_id] = {
            'start_day': start_day,
            'exp_effect': exp_effect,
            'lab_id': lab_id
        }
        
    # 3. Process Calibration Logs to find the latest valid log for each lab
    latest_calib = {}
    for idx, calib in enumerate(calibration_logs):
        calib_id, lab_id, calib_day, calib_status = calib
        # Check validity conditions
        if lab_id in lab_info and 1 <= calib_day <= reference_day and calib_status in ('PASSED', 'FAILED'):
            if lab_id not in latest_calib:
                latest_calib[lab_id] = (calib_day, idx, calib_status)
            else:
                # Use latest day. If days are the same, tie-break with the latest input index.
                if calib_day > latest_calib[lab_id][0] or (calib_day == latest_calib[lab_id][0] and idx > latest_calib[lab_id][1]):
                    latest_calib[lab_id] = (calib_day, idx, calib_status)
                    
    # 4. Process Trial Observations
    exp_trials = {exp_id: [] for exp_id in exp_info}
    for trial in trial_observations:
        trial_id, exp_id, trial_day, obs_effect, m_error, status = trial
        if exp_id in exp_info:
            start_day = exp_info[exp_id]['start_day']
            # Check validity conditions
            if start_day <= trial_day <= reference_day and status in ('VALID', 'INVALID') and m_error >= 0:
                # We only calculate features based on VALID status trials
                if status == 'VALID':
                    exp_trials[exp_id].append((obs_effect, m_error))
                    
    # 5. Process Peer Validation Studies
    exp_peers = {exp_id: {'SUPPORTED': 0, 'CONTRADICTED': 0} for exp_id in exp_info}
    for peer in peer_validation_studies:
        study_id, exp_id, valid_day, result = peer
        if exp_id in exp_info:
            start_day = exp_info[exp_id]['start_day']
            # Check validity conditions
            if start_day <= valid_day <= reference_day and result in ('SUPPORTED', 'CONTRADICTED', 'INCONCLUSIVE'):
                if result in exp_peers[exp_id]:
                    exp_peers[exp_id][result] += 1

    # 6. Calculate Risk Score for each experiment
    results = []
    
    # Process in the order they were provided in the input
    for exp in experiments:
        exp_id, exp_name, lab_id, res_area, start_day, exp_effect, idx = exp
        
        score = 0
        trials = exp_trials[exp_id]
        valid_count = len(trials)
        
        # Rule 1 & 2: validTrialCount
        if valid_count == 0:
            score += 6
        elif 0 < valid_count < 3:
            score += 3
            
        # Rule 3: effectDeviation
        if valid_count == 0:
            eff_dev = exp_effect
        else:
            sum_obs = sum(t[0] for t in trials)
            avg_obs = sum_obs // valid_count
            eff_dev = abs(exp_effect - avg_obs)
            
        if eff_dev > 20:
            score += 4
            
        # Rule 4: effectVariability
        if valid_count == 0:
            eff_var = 0
        else:
            obs_vals = [t[0] for t in trials]
            eff_var = max(obs_vals) - min(obs_vals)
            
        if eff_var > 30:
            score += 4
            
        # Rule 5: highErrorTrialCount
        high_err_count = sum(1 for t in trials if t[1] >= 10)
        if high_err_count >= 2:
            score += 3
            
        # Rule 6 & 7: latestCalibrationStatus
        if lab_id in latest_calib:
            calib_status = latest_calib[lab_id][2]
            if calib_status == 'FAILED':
                score += 4
        else:
            score += 3
            
        # Rule 8 & 9: Peer Validations
        supported = exp_peers[exp_id]['SUPPORTED']
        contradicted = exp_peers[exp_id]['CONTRADICTED']
        
        if contradicted > supported:
            score += 4
        if contradicted >= 2:
            score += 3
            
        # Rule 10 & 11: Lab Reliability and Certification
        lab = lab_info[lab_id]
        if lab['rel_score'] < 60:
            score += 3
        if lab['cert_lvl'] == 'BASIC':
            score += 2
            
        # Map Risk Score to Risk Level and append if HIGH or MEDIUM
        if score >= 12: # HIGH risk
            results.append(exp_id)
        elif 7 <= score <= 11: # MEDIUM risk
            results.append(exp_id)
            
    if not results:
        return "NA"
        
    return '\n'.join(results)

def main():
    input_data = sys.stdin.readline
    
    try:
        reference_day = int(input_data().strip())
        experiment_count = int(input_data().strip())
        lab_count = int(input_data().strip())
        trial_count = int(input_data().strip())
        calibration_count = int(input_data().strip())
        peer_count = int(input_data().strip())
    except ValueError:
        return  # EOF or bad input gracefully

    experiments = []
    for input_index in range(experiment_count):
        parts = input_data().split()
        if not parts: continue
        experiment_id, experiment_name, lab_id, research_area, start_day, expected_effect_size = parts
        experiments.append((experiment_id, experiment_name, lab_id, research_area, int(start_day), int(expected_effect_size), input_index))

    lab_profiles = []
    for _ in range(lab_count):
        parts = input_data().split()
        if not parts: continue
        lab_id, lab_name, certification_level, reliability_score = parts
        lab_profiles.append((lab_id, lab_name, certification_level, int(reliability_score)))

    trial_observations = []
    for _ in range(trial_count):
        parts = input_data().split()
        if not parts: continue
        trial_id, experiment_id, trial_day, observed_effect_size, measurement_error, status = parts
        trial_observations.append((trial_id, experiment_id, int(trial_day), int(observed_effect_size), int(measurement_error), status))

    calibration_logs = []
    for _ in range(calibration_count):
        parts = input_data().split()
        if not parts: continue
        calibration_id, lab_id, calibration_day, calibration_status = parts
        calibration_logs.append((calibration_id, lab_id, int(calibration_day), calibration_status))

    peer_validation_studies = []
    for _ in range(peer_count):
        parts = input_data().split()
        if not parts: continue
        study_id, experiment_id, validation_day, result = parts
        peer_validation_studies.append((study_id, experiment_id, int(validation_day), result))

    # Print the resulting list of experiment ids 
    print(solve(reference_day, experiments, lab_profiles, trial_observations, calibration_logs, peer_validation_studies))

if __name__ == "__main__":
    main()