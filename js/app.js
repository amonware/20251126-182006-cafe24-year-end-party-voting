class VotingApp {
    constructor() {
        this.votes = JSON.parse(localStorage.getItem('cafe24Votes')) || {};
        this.voters = JSON.parse(localStorage.getItem('cafe24Voters')) || [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateResults();
    }

    bindEvents() {
        const form = document.getElementById('votingForm');
        const modal = document.getElementById('modal');
        const closeBtn = document.querySelector('.close');

        form.addEventListener('submit', (e) => this.handleVote(e));
        closeBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    handleVote(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const restaurant = formData.get('restaurant');
        const voterName = formData.get('voterName') || document.getElementById('voterName').value;
        const department = formData.get('department') || document.getElementById('department').value;

        if (!restaurant) {
            alert('회식 장소를 선택해주세요!');
            return;
        }

        if (!voterName.trim() || !department.trim()) {
            alert('이름과 부서를 모두 입력해주세요!');
            return;
        }

        // 중복 투표 확인
        const existingVoter = this.voters.find(voter => 
            voter.name === voterName.trim() && voter.department === department.trim()
        );

        if (existingVoter) {
            alert('이미 투표하셨습니다!');
            return;
        }

        // 투표 저장
        if (!this.votes[restaurant]) {
            this.votes[restaurant] = 0;
        }
        this.votes[restaurant]++;

        // 투표자 정보 저장
        this.voters.push({
            name: voterName.trim(),
            department: department.trim(),
            restaurant: restaurant,
            timestamp: new Date().toISOString()
        });

        // 로컬 스토리지에 저장
        localStorage.setItem('cafe24Votes', JSON.stringify(this.votes));
        localStorage.setItem('cafe24Voters', JSON.stringify(this.voters));

        // 결과 업데이트
        this.updateResults();

        // 폼 리셋
        e.target.reset();

        // 모달 표시
        this.showModal(`${voterName}님의 투표가 완료되었습니다!<br>선택하신 장소: <strong>${restaurant}</strong>`);
    }

    updateResults() {
        const totalVotes = Object.values(this.votes).reduce((sum, count) => sum + count, 0);
        document.getElementById('totalVotes').textContent = totalVotes;

        const restaurants = ['한식당', '이탈리안', '일식당', '중식당', '뷔페', '고기집'];
        
        restaurants.forEach(restaurant => {
            const count = this.votes[restaurant] || 0;
            const percentage = totalVotes > 0 ? (count / totalVotes) * 100 : 0;
            
            const progressBar = document.querySelector(`[data-restaurant="${restaurant}"]`);
            const voteCountSpan = progressBar.parentElement.nextElementSibling;
            
            progressBar.style.width = `${percentage}%`;
            voteCountSpan.textContent = `${count}표`;
            
            // 색상 그라데이션 적용
            const colors = {
                '한식당': 'linear-gradient(90deg, #e74c3c, #c0392b)',
                '이탈리안': 'linear-gradient(90deg, #2ecc71, #27ae60)',
                '일식당': 'linear-gradient(90deg, #f39c12, #e67e22)',
                '중식당': 'linear-gradient(90deg, #9b59b6, #8e44ad)',
                '뷔페': 'linear-gradient(90deg, #1abc9c, #16a085)',
                '고기집': 'linear-gradient(90deg, #34495e, #2c3e50)'
            };
            
            progressBar.style.background = colors[restaurant] || 'linear-gradient(90deg, #3498db, #2980b9)';
        });
    }

    showModal(message) {
        const modal = document.getElementById('modal');
        const modalMessage = document.getElementById('modalMessage');
        
        modalMessage.innerHTML = message;
        modal.style.display = 'block';
        
        // 3초 후 자동 닫기
        setTimeout(() => {
            this.closeModal();
        }, 3000);
    }

    closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    // 관리자 기능: 투표 결과 초기화 (콘솔에서 사용)
    resetVotes() {
        if (confirm('정말로 모든 투표 결과를 초기화하시겠습니까?')) {
            localStorage.removeItem('cafe24Votes');
            localStorage.removeItem('cafe24Voters');
            this.votes = {};
            this.voters = [];
            this.updateResults();
            alert('투표 결과가 초기화되었습니다.');
        }
    }

    // 관리자 기능: 투표 결과 내보내기
    exportResults() {
        const results = {
            votes: this.votes,
            voters: this.voters,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(results, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `cafe24-voting-results-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }
}

// 앱 초기화
const votingApp = new VotingApp();

// 관리자 기능을 전역으로 노출 (개발자 콘솔에서 사용 가능)
window.resetVotes = () => votingApp.resetVotes();
window.exportResults = () => votingApp.exportResults();

// 실시간 업데이트를 위한 주기적 체크 (다른 탭에서 투표한 경우)
setInterval(() => {
    const savedVotes = JSON.parse(localStorage.getItem('cafe24Votes')) || {};
    if (JSON.stringify(savedVotes) !== JSON.stringify(votingApp.votes)) {
        votingApp.votes = savedVotes;
        votingApp.voters = JSON.parse(localStorage.getItem('cafe24Voters')) || [];
        votingApp.updateResults();
    }
}, 2000);

// 페이지 로드 시 환영 메시지
window.addEventListener('load', () => {
    setTimeout(() => {
        console.log('🎉 카페24 송년회 투표 페이지에 오신 것을 환영합니다!');
        console.log('관리자 기능:');
        console.log('- resetVotes(): 투표 결과 초기화');
        console.log('- exportResults(): 투표 결과 내보내기');
    }, 1000);
});