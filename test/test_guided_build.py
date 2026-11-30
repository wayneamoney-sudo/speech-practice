import importlib.util
from pathlib import Path
import unittest

SCRIPT=Path(__file__).resolve().parents[1]/'scripts'/'build-guided.py'

class BuildTest(unittest.TestCase):
    def test_guided_plan_contains_two_models_and_all_spoken_cues(self):
        self.assertTrue(SCRIPT.exists(), 'guided builder missing')
        spec=importlib.util.spec_from_file_location('builder',SCRIPT)
        assert spec is not None and spec.loader is not None
        module=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        plan=module.make_plan({'listen':1.0,'model':2.0,'together':1.5,'turn':4.0,'silence':0.6})
        self.assertEqual(plan['parts'].count('model'),2)
        self.assertEqual(plan['parts'][0],'listen')
        self.assertEqual(plan['parts'][-1],'turn')
        self.assertAlmostEqual(plan['togetherAt'],4.2)
        self.assertAlmostEqual(plan['turnAt'],8.9)
        self.assertAlmostEqual(plan['duration'],12.9)
        with self.assertRaises(ValueError):
            module.make_plan({'listen':-1,'model':2,'together':1,'turn':4,'silence':0.6})

if __name__=='__main__':unittest.main()
